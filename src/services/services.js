import api from './api';

export { aiService } from './aiService';
export { wealthService, collabService } from './wealthService';

export const authService = {
  profile: () => api.get('/auth/profile').then((r) => r.data),
  updateProfile: (data) => api.put('/auth/profile', data).then((r) => r.data),
  changePassword: (data) => api.put('/auth/password', data).then((r) => r.data),
  setup2FA: () => api.post('/auth/2fa/setup').then((r) => r.data),
  enable2FA: (code) => api.post('/auth/2fa/enable', { code }).then((r) => r.data),
  disable2FA: () => api.post('/auth/2fa/disable').then((r) => r.data),
  sessions: () => api.get('/auth/sessions').then((r) => r.data),
  revokeSession: (id) => api.delete(`/auth/sessions/${id}`).then((r) => r.data),
  exportJson: () => api.get('/auth/export-json').then((r) => r.data),
  loadDemoData: () => api.post('/auth/load-demo').then((r) => r.data),
  deleteAccount: () => api.delete('/auth/account').then((r) => r.data),
  health: () => api.get('/health').then((r) => r.data),
};

export const expenseService = {
  list: (params) => api.get('/expenses', { params }).then((r) => r.data),
  create: (data) => api.post('/expenses', data).then((r) => r.data),
  update: (id, data) => api.put(`/expenses/${id}`, data).then((r) => r.data),
  remove: (id) => api.delete(`/expenses/${id}`).then((r) => r.data),
  bulkDelete: (ids) => api.post('/expenses/bulk-delete', { ids }).then((r) => r.data),
  importCsv: (file) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post('/expenses/import', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }).then((r) => r.data);
  },
};

export const incomeService = {
  list: (params) => api.get('/income', { params }).then((r) => r.data),
  create: (data) => api.post('/income', data).then((r) => r.data),
  update: (id, data) => api.put(`/income/${id}`, data).then((r) => r.data),
  remove: (id) => api.delete(`/income/${id}`).then((r) => r.data),
  bulkDelete: (ids) => api.post('/income/bulk-delete', { ids }).then((r) => r.data),
};

export const budgetService = {
  list: (params) => api.get('/budgets', { params }).then((r) => r.data),
  create: (data) => api.post('/budgets', data).then((r) => r.data),
  update: (id, data) => api.put(`/budgets/${id}`, data).then((r) => r.data),
  remove: (id) => api.delete(`/budgets/${id}`).then((r) => r.data),
  copyPrevious: (data) => api.post('/budgets/copy-previous', data).then((r) => r.data),
};

export const recurringService = {
  list: () => api.get('/recurring').then((r) => r.data),
  create: (data) => api.post('/recurring', data).then((r) => r.data),
  update: (id, data) => api.put(`/recurring/${id}`, data).then((r) => r.data),
  remove: (id) => api.delete(`/recurring/${id}`).then((r) => r.data),
  processDue: () => api.post('/recurring/process').then((r) => r.data),
};

export const goalService = {
  list: () => api.get('/goals').then((r) => r.data),
  create: (data) => api.post('/goals', data).then((r) => r.data),
  update: (id, data) => api.put(`/goals/${id}`, data).then((r) => r.data),
  contribute: (id, amount) => api.post(`/goals/${id}/contribute`, { amount }).then((r) => r.data),
  remove: (id) => api.delete(`/goals/${id}`).then((r) => r.data),
};

export const analyticsService = {
  summary: (params) => api.get('/analytics/summary', { params }).then((r) => r.data),
  categories: (params) => api.get('/analytics/categories', { params }).then((r) => r.data),
  paymentMethods: (params) => api.get('/analytics/payment-methods', { params }).then((r) => r.data),
  monthly: () => api.get('/analytics/monthly').then((r) => r.data),
  trends: (params) => api.get('/analytics/trends', { params }).then((r) => r.data),
  budgetComparison: (params) => api.get('/analytics/budget-comparison', { params }).then((r) => r.data),
  insights: (params) => api.get('/analytics/insights', { params }).then((r) => r.data),
};
