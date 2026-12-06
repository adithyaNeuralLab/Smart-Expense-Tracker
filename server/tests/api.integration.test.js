import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'smart-expense-test-'));
process.env.NODE_ENV = 'test';
process.env.STORAGE_MODE = 'local';
process.env.DATA_DIR = tempDir;
process.env.JWT_SECRET = 'test_super_secret_key_for_vitest_suite_123456';

const { connectDB, disconnectDB } = await import('../config/db.js');
const { createApp } = await import('../app.js');
const { clearLocalCollectionsCache } = await import('../storage/localStore.js');

let app;
let tokenA;
let tokenB;

beforeAll(async () => {
  await connectDB();
  app = createApp();
});

afterAll(async () => {
  await disconnectDB();
  clearLocalCollectionsCache();
  fs.rmSync(tempDir, { recursive: true, force: true });
});

describe('Smart Expense Tracker API Integration & Security', () => {
  it('exposes health endpoint with security headers and hides x-powered-by', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.storageMode).toBe('local');
    expect(res.headers['x-powered-by']).toBeUndefined();
    expect(res.headers['x-content-type-options']).toBe('nosniff');
  });

  it('registers two users, validates inputs, and supports login & profile updates', async () => {
    const badReg = await request(app)
      .post('/api/auth/register')
      .send({ name: 'A', email: 'invalid-email', password: '123', confirmPassword: '123' });
    expect(badReg.status).toBe(400);

    const regA = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Alice', email: 'alice@test.com', password: 'Password123', confirmPassword: 'Password123' });
    expect(regA.status).toBe(201);
    expect(regA.body.token).toBeTruthy();
    tokenA = regA.body.token;

    const dupA = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Alice', email: 'alice@test.com', password: 'Password123', confirmPassword: 'Password123' });
    expect(dupA.status).toBe(409);

    const regB = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Bob', email: 'bob@test.com', password: 'Password123', confirmPassword: 'Password123' });
    expect(regB.status).toBe(201);
    tokenB = regB.body.token;

    const loginRes = await request(app)
      .post('/api/auth/login')
      .send({ email: 'alice@test.com', password: 'Password123' });
    expect(loginRes.status).toBe(200);

    const profRes = await request(app)
      .put('/api/auth/profile')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ currency: 'USD', theme: 'dark' });
    expect(profRes.status).toBe(200);
    expect(profRes.body.user.currency).toBe('USD');
  });

  it('rejects unauthenticated access and malformed IDs safely', async () => {
    const unauth = await request(app).get('/api/expenses');
    expect(unauth.status).toBe(401);

    const badId = await request(app)
      .delete('/api/expenses/not-a-valid-object-id')
      .set('Authorization', `Bearer ${tokenA}`);
    expect(badId.status).toBe(400);
  });

  it('enforces CRUD, ReDoS-safe search, bulk delete, CSV import, and tenant isolation', async () => {
    const today = new Date().toISOString().slice(0, 10);
    const created = await request(app)
      .post('/api/expenses')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ amount: 500, category: 'Food', date: today, paymentMethod: 'UPI', description: 'Coffee & Lunch' });
    expect(created.status).toBe(201);
    const expenseId = created.body._id;

    // Tenant isolation: Bob cannot edit or delete Alice's expense
    const bobUpdate = await request(app)
      .put(`/api/expenses/${expenseId}`)
      .set('Authorization', `Bearer ${tokenB}`)
      .send({ amount: 999 });
    expect(bobUpdate.status).toBe(404);

    // ReDoS-like search query should not crash
    const searchRes = await request(app)
      .get('/api/expenses')
      .query({ search: '(a+)+$', sortBy: '__proto__' })
      .set('Authorization', `Bearer ${tokenA}`);
    expect(searchRes.status).toBe(200);
    expect(Array.isArray(searchRes.body)).toBe(true);

    // CSV import
    const csvPayload = `date,category,paymentMethod,amount,description\n${today},Travel,Cash,300,Metro\n`;
    const importRes = await request(app)
      .post('/api/expenses/import')
      .set('Authorization', `Bearer ${tokenA}`)
      .attach('file', Buffer.from(csvPayload), 'expenses.csv');
    expect(importRes.status).toBe(201);
    expect(importRes.body.importedCount).toBe(1);

    // Bulk delete
    const listRes = await request(app).get('/api/expenses').set('Authorization', `Bearer ${tokenA}`);
    expect(listRes.body.length).toBe(2);

    const bulkRes = await request(app)
      .post('/api/expenses/bulk-delete')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ ids: [listRes.body[0]._id] });
    expect(bulkRes.status).toBe(200);
    expect(bulkRes.body.deletedCount).toBe(1);
  });

  it('handles income, budgets, recurring rules processing, savings goals, and analytics', async () => {
    const now = new Date();
    const today = now.toISOString().slice(0, 10);

    const inc = await request(app)
      .post('/api/income')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ amount: 10000, source: 'Salary', date: today, description: 'Monthly pay' });
    expect(inc.status).toBe(201);

    const budget = await request(app)
      .post('/api/budgets')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ category: 'Food', amount: 2000, month: now.getMonth() + 1, year: now.getFullYear() });
    expect(budget.status).toBe(201);

    // Recurring rule due today
    const rec = await request(app)
      .post('/api/recurring')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({
        type: 'expense',
        amount: 200,
        categoryOrSource: 'Bills',
        paymentMethod: 'UPI',
        description: 'Mobile plan',
        frequency: 'monthly',
        nextRunDate: today,
      });
    expect(rec.status).toBe(201);

    const proc = await request(app)
      .post('/api/recurring/process')
      .set('Authorization', `Bearer ${tokenA}`);
    expect(proc.status).toBe(200);
    expect(proc.body.createdExpenses).toBe(1);

    // Savings goal + contribution completion
    const goal = await request(app)
      .post('/api/goals')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ name: 'Laptop', targetAmount: 5000, currentAmount: 4000 });
    expect(goal.status).toBe(201);

    const contrib = await request(app)
      .post(`/api/goals/${goal.body._id}/contribute`)
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ amount: 1000 });
    expect(contrib.status).toBe(200);
    expect(contrib.body.completed).toBe(true);

    // Analytics endpoints
    const [summary, cats, methods, monthly, trends, insights] = await Promise.all([
      request(app).get('/api/analytics/summary').set('Authorization', `Bearer ${tokenA}`),
      request(app).get('/api/analytics/categories').set('Authorization', `Bearer ${tokenA}`),
      request(app).get('/api/analytics/payment-methods').set('Authorization', `Bearer ${tokenA}`),
      request(app).get('/api/analytics/monthly').set('Authorization', `Bearer ${tokenA}`),
      request(app).get('/api/analytics/trends').set('Authorization', `Bearer ${tokenA}`),
      request(app).get('/api/analytics/insights').set('Authorization', `Bearer ${tokenA}`),
    ]);

    expect(summary.status).toBe(200);
    expect(summary.body.totalIncome).toBe(10000);
    expect(cats.status).toBe(200);
    expect(methods.status).toBe(200);
    expect(monthly.status).toBe(200);
    expect(trends.status).toBe(200);
    expect(insights.status).toBe(200);
    expect(insights.body.goalsSummary.completed).toBe(1);
  });
});
