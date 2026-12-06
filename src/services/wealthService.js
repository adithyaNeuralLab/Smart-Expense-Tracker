import api from './api';

export const wealthService = {
  accounts: () => api.get('/wealth/accounts').then((r) => r.data),
  createAccount: (data) => api.post('/wealth/accounts', data).then((r) => r.data),
  deleteAccount: (id) => api.delete(`/wealth/accounts/${id}`).then((r) => r.data),
  transfer: (data) => api.post('/wealth/accounts/transfer', data).then((r) => r.data),

  debts: () => api.get('/wealth/debts').then((r) => r.data),
  createDebt: (data) => api.post('/wealth/debts', data).then((r) => r.data),
  payDebt: (id, amount) => api.post(`/wealth/debts/${id}/pay`, { amount }).then((r) => r.data),
  deleteDebt: (id) => api.delete(`/wealth/debts/${id}`).then((r) => r.data),

  netWorth: () => api.get('/wealth/net-worth').then((r) => r.data),
  createNetWorthItem: (data) => api.post('/wealth/net-worth', data).then((r) => r.data),
  deleteNetWorthItem: (id) => api.delete(`/wealth/net-worth/${id}`).then((r) => r.data),

  investments: () => api.get('/wealth/investments').then((r) => r.data),
  createInvestment: (data) => api.post('/wealth/investments', data).then((r) => r.data),
  deleteInvestment: (id) => api.delete(`/wealth/investments/${id}`).then((r) => r.data),
};

export const collabService = {
  groups: () => api.get('/collab/shared').then((r) => r.data),
  createGroup: (data) => api.post('/collab/shared', data).then((r) => r.data),
  addGroupExpense: (id, data) => api.post(`/collab/shared/${id}/expenses`, data).then((r) => r.data),
  settleExpense: (id, expenseId) => api.post(`/collab/shared/${id}/expenses/${expenseId}/settle`).then((r) => r.data),
  deleteGroup: (id) => api.delete(`/collab/shared/${id}`).then((r) => r.data),

  notifications: () => api.get('/collab/notifications').then((r) => r.data),
  pushSync: (operations) => api.post('/collab/sync/push', { operations }).then((r) => r.data),
  backups: () => api.get('/collab/backups').then((r) => r.data),
  createBackup: (label) => api.post('/collab/backups', { label }).then((r) => r.data),
  restoreBackup: (id) => api.post(`/collab/backups/${id}/restore`).then((r) => r.data),
};
