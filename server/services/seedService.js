import bcrypt from 'bcryptjs';
import { repos } from '../storage/repository.js';

export async function seedDataForUser(userId, { resetExisting = true } = {}) {
  if (resetExisting) {
    await Promise.all([
      repos.expenses.deleteMany({ userId }),
      repos.income.deleteMany({ userId }),
      repos.budgets.deleteMany({ userId }),
      repos.recurring.deleteMany({ userId }),
      repos.goals.deleteMany({ userId }),
      repos.accounts.deleteMany({ userId }),
      repos.debts.deleteMany({ userId }),
      repos.netWorth.deleteMany({ userId }),
      repos.investments.deleteMany({ userId }),
      repos.sharedGroups.deleteMany({ userId }),
    ]);
  }

  const now = new Date();
  const y = now.getFullYear();
  const m = now.getMonth();

  const incomes = [
    { amount: 45000, source: 'Salary', date: new Date(y, m, 1), description: 'Monthly salary' },
    { amount: 8500, source: 'Freelance', date: new Date(y, m, 10), description: 'UI consulting project' },
    { amount: 45000, source: 'Salary', date: new Date(y, m - 1, 1), description: 'Last month salary' },
    { amount: 6000, source: 'Freelance', date: new Date(y, m - 1, 12), description: 'Web app audit' },
  ];

  const expenses = [
    { amount: 4500, category: 'Food', date: new Date(y, m, 2), paymentMethod: 'UPI', description: 'Weekly groceries' },
    { amount: 12000, category: 'Rent', date: new Date(y, m, 3), paymentMethod: 'Bank Transfer', description: 'Apartment rent' },
    { amount: 2200, category: 'Transportation', date: new Date(y, m, 5), paymentMethod: 'Cash', description: 'Fuel & metro' },
    { amount: 3400, category: 'Shopping', date: new Date(y, m, 8), paymentMethod: 'Credit Card', description: 'Workwear & essentials' },
    { amount: 2500, category: 'Education', date: new Date(y, m, 10), paymentMethod: 'Bank Transfer', description: 'Online course subscription' },
    { amount: 3100, category: 'Bills', date: new Date(y, m, 12), paymentMethod: 'UPI', description: 'Electricity & fiber internet' },
    { amount: 1500, category: 'Entertainment', date: new Date(y, m, 15), paymentMethod: 'Debit Card', description: 'Cinema & streaming' },
    { amount: 950, category: 'Food', date: new Date(y, m, 16), paymentMethod: 'UPI', description: 'Team dinner' },
    { amount: 1800, category: 'Healthcare', date: new Date(y, m, 17), paymentMethod: 'Credit Card', description: 'Pharmacy & checkup' },
    { amount: 1200, category: 'Transportation', date: new Date(y, m, 18), paymentMethod: 'Cash', description: 'Cab rides' },
    { amount: 2200, category: 'Food', date: new Date(y, m, 20), paymentMethod: 'UPI', description: 'Organic market groceries' },
    { amount: 4000, category: 'Food', date: new Date(y, m - 1, 3), paymentMethod: 'UPI', description: 'Last month groceries' },
    { amount: 12000, category: 'Rent', date: new Date(y, m - 1, 3), paymentMethod: 'Bank Transfer', description: 'Last month rent' },
    { amount: 1500, category: 'Transportation', date: new Date(y, m - 1, 7), paymentMethod: 'Cash', description: 'Last month fuel' },
    { amount: 2800, category: 'Bills', date: new Date(y, m - 1, 14), paymentMethod: 'UPI', description: 'Last month bills' },
  ];

  const budgets = [
    { category: 'Food', amount: 8500, month: m + 1, year: y },
    { category: 'Rent', amount: 12000, month: m + 1, year: y },
    { category: 'Transportation', amount: 4000, month: m + 1, year: y },
    { category: 'Shopping', amount: 3000, month: m + 1, year: y },
    { category: 'Bills', amount: 3500, month: m + 1, year: y },
    { category: 'Entertainment', amount: 2000, month: m + 1, year: y },
    { category: 'Education', amount: 3000, month: m + 1, year: y },
  ];

  const nextMonth = new Date(y, m + 1, 1);
  const recurring = [
    {
      type: 'income',
      amount: 45000,
      categoryOrSource: 'Salary',
      paymentMethod: 'Bank Transfer',
      description: 'Monthly Salary Auto-Deposit',
      frequency: 'monthly',
      nextRunDate: nextMonth,
      active: true,
    },
    {
      type: 'expense',
      amount: 12000,
      categoryOrSource: 'Rent',
      paymentMethod: 'Bank Transfer',
      description: 'Monthly Apartment Rent',
      frequency: 'monthly',
      nextRunDate: nextMonth,
      active: true,
    },
    {
      type: 'expense',
      amount: 649,
      categoryOrSource: 'Entertainment',
      paymentMethod: 'UPI',
      description: 'Streaming & Music Bundle',
      frequency: 'monthly',
      nextRunDate: new Date(y, m + 1, 5),
      active: true,
    },
  ];

  const goals = [
    {
      name: 'Emergency Fund',
      targetAmount: 100000,
      currentAmount: 42500,
      targetDate: new Date(y + 1, m, 1),
      category: 'Safety Net',
      notes: '6 months living expenses cushion',
      completed: false,
    },
    {
      name: 'MacBook / Workstation Upgrade',
      targetAmount: 85000,
      currentAmount: 55000,
      targetDate: new Date(y, m + 4, 15),
      category: 'Tech',
      notes: 'Development & productivity upgrade',
      completed: false,
    },
    {
      name: 'Weekend Hill Trip',
      targetAmount: 15000,
      currentAmount: 15000,
      targetDate: new Date(y, m + 1, 20),
      category: 'Travel',
      notes: 'Fully funded!',
      completed: true,
    },
  ];

  const accounts = [
    { name: 'Primary Salary Bank', type: 'Bank', balance: 68500, institution: 'HDFC Bank', lastFour: '4421' },
    { name: 'Emergency Savings Vault', type: 'Savings', balance: 95000, institution: 'SBI', lastFour: '8890' },
    { name: 'UPI & Cash Wallet', type: 'Digital Wallet', balance: 6400, institution: 'UPI Lite', lastFour: '' },
    { name: 'Rewards Credit Card', type: 'Credit Card', balance: -7200, institution: 'ICICI Bank', lastFour: '3104' },
  ];

  const debts = [
    { name: 'Education Loan', type: 'Education Loan', principal: 250000, remainingBalance: 145000, interestRate: 8.5, emiAmount: 6500, minimumPayment: 6500, dueDay: 5 },
    { name: 'Rewards Card Balance', type: 'Credit Card', principal: 12000, remainingBalance: 7200, interestRate: 18, emiAmount: 2500, minimumPayment: 1200, dueDay: 15 },
  ];

  const netWorthItems = [
    { name: 'Gold Jewelry / Coins', kind: 'asset', category: 'Other', value: 45000, notes: 'Physical reserve' },
    { name: 'Security Deposit', kind: 'asset', category: 'Savings', value: 30000, notes: 'Apartment refundable deposit' },
  ];

  const investments = [
    { name: 'Nifty 50 Index Fund', assetType: 'Mutual Funds', investedAmount: 60000, currentValue: 71400, units: 320, notes: 'Monthly SIP' },
    { name: 'Bluechip Equity Basket', assetType: 'Stocks', investedAmount: 40000, currentValue: 46200, units: 28, notes: 'Long-term growth' },
    { name: '1-Year Fixed Deposit', assetType: 'Fixed Deposit', investedAmount: 50000, currentValue: 53600, units: 1, notes: '7.2% p.a.' },
  ];

  const sharedGroups = [
    {
      name: 'Apartment Flatmates',
      sharedBudget: 18000,
      members: [
        { name: 'Demo User', email: 'demo@expense.com', role: 'owner' },
        { name: 'Rohan', email: 'rohan@example.com', role: 'editor' },
        { name: 'Priya', email: 'priya@example.com', role: 'member' },
      ],
      expenses: [
        { _id: 'sh-1', description: 'Shared Fiber & Electricity', amount: 3600, paidBy: 'Demo User', splitAmong: ['Demo User', 'Rohan', 'Priya'], date: new Date(y, m, 6), settled: false },
        { _id: 'sh-2', description: 'Weekend Household Groceries', amount: 2400, paidBy: 'Rohan', splitAmong: ['Demo User', 'Rohan', 'Priya'], date: new Date(y, m, 9), settled: false },
      ],
    },
  ];

  await Promise.all([
    repos.income.insertMany(incomes.map((i) => ({ ...i, userId }))),
    repos.expenses.insertMany(expenses.map((e) => ({ ...e, userId }))),
    repos.budgets.insertMany(budgets.map((b) => ({ ...b, userId }))),
    repos.recurring.insertMany(recurring.map((r) => ({ ...r, userId }))),
    repos.goals.insertMany(goals.map((g) => ({ ...g, userId }))),
    repos.accounts.insertMany(accounts.map((a) => ({ ...a, userId }))),
    repos.debts.insertMany(debts.map((d) => ({ ...d, userId }))),
    repos.netWorth.insertMany(netWorthItems.map((n) => ({ ...n, userId }))),
    repos.investments.insertMany(investments.map((inv) => ({ ...inv, userId }))),
    repos.sharedGroups.insertMany(sharedGroups.map((sg) => ({ ...sg, userId }))),
  ]);
}

export async function ensureDemoUserAndSeed() {
  const email = 'demo@expense.com';
  let user = await repos.users.findOne({ email });
  if (!user) {
    const hashed = await bcrypt.hash('password123', 10);
    user = await repos.users.create({
      name: 'Demo User',
      email,
      password: hashed,
      currency: 'INR',
      theme: 'system',
    });
  }
  await seedDataForUser(String(user._id), { resetExisting: true });
  return user;
}

export async function ensureDemoUserIfNoUsers() {
  const existingUsers = await repos.users.find({}, { limit: 1 });
  if (existingUsers.length === 0) {
    await ensureDemoUserAndSeed();
    console.log('Initialized default demo account: demo@expense.com / password123');
  }
}
