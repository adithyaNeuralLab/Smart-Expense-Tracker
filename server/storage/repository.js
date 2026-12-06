import { isMongoConnected } from '../config/db.js';
import { getLocalCollection } from './localStore.js';
import User from '../models/User.js';
import Expense from '../models/Expense.js';
import Income from '../models/Income.js';
import Budget from '../models/Budget.js';
import RecurringTransaction from '../models/RecurringTransaction.js';
import SavingsGoal from '../models/SavingsGoal.js';
import Account from '../models/Account.js';
import Debt from '../models/Debt.js';
import NetWorthItem from '../models/NetWorthItem.js';
import Investment from '../models/Investment.js';
import SharedGroup from '../models/SharedGroup.js';
import Notification from '../models/Notification.js';
import SessionLog from '../models/SessionLog.js';
import BackupSnapshot from '../models/BackupSnapshot.js';
import GamificationProfile from '../models/GamificationProfile.js';

function toPlain(doc) {
  if (!doc) return null;
  if (typeof doc.toObject === 'function') {
    const obj = doc.toObject();
    obj._id = String(obj._id);
    if (obj.userId) obj.userId = String(obj.userId);
    return obj;
  }
  return doc;
}

function createRepository(Model, collectionName) {
  return {
    async find(query = {}, options = {}) {
      if (isMongoConnected()) {
        let cursor = Model.find(query);
        if (options.sort) cursor = cursor.sort(options.sort);
        if (options.limit) cursor = cursor.limit(options.limit);
        const docs = await cursor.lean();
        return docs.map((d) => ({
          ...d,
          _id: String(d._id),
          userId: d.userId ? String(d.userId) : d.userId,
        }));
      }
      return getLocalCollection(collectionName).find(query, options);
    },

    async findOne(query = {}) {
      if (isMongoConnected()) {
        const doc = await Model.findOne(query).lean();
        if (!doc) return null;
        return { ...doc, _id: String(doc._id), userId: doc.userId ? String(doc.userId) : doc.userId };
      }
      return getLocalCollection(collectionName).findOne(query);
    },

    async findById(id) {
      if (isMongoConnected()) {
        const doc = await Model.findById(id).lean();
        if (!doc) return null;
        return { ...doc, _id: String(doc._id), userId: doc.userId ? String(doc.userId) : doc.userId };
      }
      return getLocalCollection(collectionName).findById(id);
    },

    async create(data) {
      if (isMongoConnected()) {
        const created = await Model.create(data);
        return toPlain(created);
      }
      return getLocalCollection(collectionName).create(data);
    },

    async insertMany(items) {
      if (isMongoConnected()) {
        const inserted = await Model.insertMany(items);
        return inserted.map(toPlain);
      }
      return getLocalCollection(collectionName).insertMany(items);
    },

    async updateOne(query, updates) {
      if (isMongoConnected()) {
        const updated = await Model.findOneAndUpdate(query, updates, { new: true, runValidators: true }).lean();
        if (!updated) return null;
        return { ...updated, _id: String(updated._id), userId: updated.userId ? String(updated.userId) : updated.userId };
      }
      return getLocalCollection(collectionName).updateOne(query, updates);
    },

    async deleteOne(query) {
      if (isMongoConnected()) {
        const deleted = await Model.findOneAndDelete(query).lean();
        if (!deleted) return null;
        return { ...deleted, _id: String(deleted._id) };
      }
      return getLocalCollection(collectionName).deleteOne(query);
    },

    async deleteMany(query) {
      if (isMongoConnected()) {
        return Model.deleteMany(query);
      }
      return getLocalCollection(collectionName).deleteMany(query);
    },
  };
}

export const repos = {
  users: createRepository(User, 'users'),
  expenses: createRepository(Expense, 'expenses'),
  income: createRepository(Income, 'income'),
  budgets: createRepository(Budget, 'budgets'),
  recurring: createRepository(RecurringTransaction, 'recurring'),
  goals: createRepository(SavingsGoal, 'goals'),
  accounts: createRepository(Account, 'accounts'),
  debts: createRepository(Debt, 'debts'),
  netWorth: createRepository(NetWorthItem, 'networth'),
  investments: createRepository(Investment, 'investments'),
  sharedGroups: createRepository(SharedGroup, 'sharedgroups'),
  notifications: createRepository(Notification, 'notifications'),
  sessions: createRepository(SessionLog, 'sessions'),
  backups: createRepository(BackupSnapshot, 'backups'),
  gamification: createRepository(GamificationProfile, 'gamification'),
};
