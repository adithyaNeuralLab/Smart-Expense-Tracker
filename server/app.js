import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import { env } from './config/env.js';
import { getStorageMode } from './config/db.js';
import {
  apiLimiter,
  createCorsMiddleware,
  createSecurityHeaders,
  sanitizeRequest,
} from './middleware/security.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import authRoutes from './routes/auth.js';
import expenseRoutes from './routes/expenses.js';
import incomeRoutes from './routes/income.js';
import budgetRoutes from './routes/budgets.js';
import analyticsRoutes from './routes/analytics.js';
import recurringRoutes from './routes/recurring.js';
import goalRoutes from './routes/goals.js';
import aiRoutes from './routes/ai.js';
import wealthRoutes from './routes/wealth.js';
import collabRoutes from './routes/collab.js';

export function createApp({ serveStatic = false, staticDir = path.join(env.projectRoot, 'dist') } = {}) {
  const app = express();

  app.disable('x-powered-by');
  app.use(createSecurityHeaders());
  app.use(createCorsMiddleware());
  app.use(express.json({ limit: '100kb' }));
  app.use(sanitizeRequest);

  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      message: 'Expense Tracker API running',
      storageMode: getStorageMode(),
      version: '3.0.0',
    });
  });

  app.use('/api', apiLimiter);
  app.use('/api/auth', authRoutes);
  app.use('/api/expenses', expenseRoutes);
  app.use('/api/income', incomeRoutes);
  app.use('/api/budgets', budgetRoutes);
  app.use('/api/analytics', analyticsRoutes);
  app.use('/api/recurring', recurringRoutes);
  app.use('/api/goals', goalRoutes);
  app.use('/api/ai', aiRoutes);
  app.use('/api/wealth', wealthRoutes);
  app.use('/api/collab', collabRoutes);

  if (serveStatic && fs.existsSync(staticDir)) {
    app.use(express.static(staticDir));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api')) return next();
      res.sendFile(path.join(staticDir, 'index.html'));
    });
  } else {
    app.use('/api', notFoundHandler);
  }

  app.use(errorHandler);
  return app;
}
