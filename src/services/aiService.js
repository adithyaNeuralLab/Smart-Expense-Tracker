import api from './api';

export const aiService = {
  analysis: (params) => api.get('/ai/analysis', { params }).then((r) => r.data),
  categorize: (description, merchant) =>
    api.post('/ai/categorize', { description, merchant }).then((r) => r.data),
  chat: (message) => api.post('/ai/chat', { message }).then((r) => r.data),
  parseReceipt: (text) => api.post('/ai/receipt-parse', { text }).then((r) => r.data),
  previewStatement: (file) => {
    const fd = new FormData();
    fd.append('file', file);
    return api
      .post('/ai/statement-preview', fd, { headers: { 'Content-Type': 'multipart/form-data' } })
      .then((r) => r.data);
  },
  confirmStatement: (transactions) =>
    api.post('/ai/statement-confirm', { transactions }).then((r) => r.data),
  subscriptions: () => api.get('/ai/subscriptions').then((r) => r.data),
  calendar: (params) => api.get('/ai/calendar', { params }).then((r) => r.data),
  gamification: () => api.get('/ai/gamification').then((r) => r.data),
  progressChallenge: (challengeId) =>
    api.post(`/ai/gamification/challenges/${challengeId}/progress`).then((r) => r.data),
};
