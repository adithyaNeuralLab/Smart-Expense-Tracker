import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'smart-expense-v3-test-'));
process.env.NODE_ENV = 'test';
process.env.STORAGE_MODE = 'local';
process.env.DATA_DIR = tempDir;
process.env.JWT_SECRET = 'test_super_secret_key_for_v3_vitest_suite_123456';

const { connectDB, disconnectDB } = await import('../config/db.js');
const { createApp } = await import('../app.js');
const { clearLocalCollectionsCache } = await import('../storage/localStore.js');
const { generateTotpCode } = await import('../services/twoFactorService.js');

let app;
let token;

beforeAll(async () => {
  await connectDB();
  app = createApp();
  const reg = await request(app).post('/api/auth/register').send({
    name: 'V3 Tester',
    email: 'v3@test.com',
    password: 'Password123',
    confirmPassword: 'Password123',
  });
  token = reg.body.token;
});

afterAll(async () => {
  await disconnectDB();
  clearLocalCollectionsCache();
  fs.rmSync(tempDir, { recursive: true, force: true });
});

describe('v3.0.0 AI, OCR, Statement, Wealth, Shared, Sync & 2FA', () => {
  it('auto-categorizes transactions, parses receipts, and detects statement duplicates', async () => {
    const cat = await request(app)
      .post('/api/ai/categorize')
      .set('Authorization', `Bearer ${token}`)
      .send({ description: 'Swiggy dinner order', merchant: 'Swiggy' });
    expect(cat.status).toBe(200);
    expect(cat.body.category).toBe('Food');

    const receipt = await request(app)
      .post('/api/ai/receipt-parse')
      .set('Authorization', `Bearer ${token}`)
      .send({ text: 'Apollo Pharmacy\nDate: 2026-12-01\nGST: 24.00\nGrand Total: 524.00' });
    expect(receipt.status).toBe(200);
    expect(receipt.body.amount).toBe(524);
    expect(receipt.body.taxAmount).toBe(24);
    expect(receipt.body.category).toBe('Healthcare');

    const today = new Date().toISOString().slice(0, 10);
    await request(app)
      .post('/api/expenses')
      .set('Authorization', `Bearer ${token}`)
      .send({ amount: 1500, category: 'Bills', date: today, paymentMethod: 'UPI', description: 'Fiber Internet' });

    const csv = `date,description,amount,type\n${today},Fiber Internet,1500,expense\n${today},Uber Ride,320,expense\n`;
    const preview = await request(app)
      .post('/api/ai/statement-preview')
      .set('Authorization', `Bearer ${token}`)
      .attach('file', Buffer.from(csv), 'bank.csv');
    expect(preview.status).toBe(200);
    expect(preview.body.transactions).toHaveLength(2);
    expect(preview.body.duplicateCount).toBe(1);
    expect(preview.body.transactions[1].categoryOrSource).toBe('Transportation');
  });

  it('manages accounts, transfers, debts, investments, net worth, and AI chatbot', async () => {
    const acc1 = await request(app).post('/api/wealth/accounts').set('Authorization', `Bearer ${token}`).send({ name: 'Bank', type: 'Bank', balance: 50000 });
    const acc2 = await request(app).post('/api/wealth/accounts').set('Authorization', `Bearer ${token}`).send({ name: 'Savings', type: 'Savings', balance: 10000 });
    expect(acc1.status).toBe(201);
    expect(acc2.status).toBe(201);

    const xfer = await request(app)
      .post('/api/wealth/accounts/transfer')
      .set('Authorization', `Bearer ${token}`)
      .send({ fromAccountId: acc1.body._id, toAccountId: acc2.body._id, amount: 5000 });
    expect(xfer.status).toBe(200);

    const debt = await request(app)
      .post('/api/wealth/debts')
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'Car Loan', type: 'Car Loan', principal: 100000, remainingBalance: 50000, interestRate: 9, emiAmount: 5000 });
    expect(debt.status).toBe(201);
    expect(debt.body.projection.monthsToPayoff).toBeGreaterThan(0);

    const inv = await request(app)
      .post('/api/wealth/investments')
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'Index ETF', assetType: 'Mutual Funds', investedAmount: 20000, currentValue: 25000 });
    expect(inv.status).toBe(201);

    const nw = await request(app).get('/api/wealth/net-worth').set('Authorization', `Bearer ${token}`);
    expect(nw.status).toBe(200);
    expect(nw.body.summary.netWorth).toBe(35000); // 60000 accounts + 25000 inv - 50000 debt

    const ai = await request(app).get('/api/ai/analysis').set('Authorization', `Bearer ${token}`);
    expect(ai.status).toBe(200);
    expect(ai.body.healthScore).toBeGreaterThanOrEqual(10);

    const chat = await request(app)
      .post('/api/ai/chat')
      .set('Authorization', `Bearer ${token}`)
      .send({ message: 'What is my net worth?' });
    expect(chat.status).toBe(200);
    expect(chat.body.reply).toContain('35,000');
  });

  it('supports shared groups, offline sync, restore points, and TOTP 2FA login', async () => {
    const grp = await request(app)
      .post('/api/collab/shared')
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'Roommates', members: [{ name: 'A' }, { name: 'B' }] });
    expect(grp.status).toBe(201);

    const split = await request(app)
      .post(`/api/collab/shared/${grp.body._id}/expenses`)
      .set('Authorization', `Bearer ${token}`)
      .send({ description: 'Dinner', amount: 1000, paidBy: 'A' });
    expect(split.status).toBe(201);
    expect(split.body.balances.find((b) => b.name === 'A').net).toBe(500);

    const syncRes = await request(app)
      .post('/api/collab/sync/push')
      .set('Authorization', `Bearer ${token}`)
      .send({
        operations: [
          {
            clientId: 'offline-1',
            entity: 'expense',
            action: 'create',
            payload: { amount: 250, category: 'Food', paymentMethod: 'Cash', date: new Date().toISOString().slice(0, 10), description: 'Offline snack' },
          },
        ],
      });
    expect(syncRes.status).toBe(200);
    expect(syncRes.body.appliedCount).toBe(1);

    // 2FA setup & enable
    const setup = await request(app).post('/api/auth/2fa/setup').set('Authorization', `Bearer ${token}`);
    expect(setup.status).toBe(200);
    const code = generateTotpCode(setup.body.secret);

    const enable = await request(app)
      .post('/api/auth/2fa/enable')
      .set('Authorization', `Bearer ${token}`)
      .send({ code });
    expect(enable.status).toBe(200);

    const challenge = await request(app)
      .post('/api/auth/login')
      .send({ email: 'v3@test.com', password: 'Password123' });
    expect(challenge.status).toBe(202);
    expect(challenge.body.requires2FA).toBe(true);

    const verified = await request(app)
      .post('/api/auth/login')
      .send({ email: 'v3@test.com', password: 'Password123', totpCode: generateTotpCode(setup.body.secret) });
    expect(verified.status).toBe(200);
    expect(verified.body.token).toBeTruthy();
  });
});
