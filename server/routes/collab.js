import { Router } from 'express';
import {
  getSharedGroups,
  createSharedGroup,
  addSharedExpense,
  settleSharedExpense,
  deleteSharedGroup,
  getNotifications,
  pushSync,
  listBackups,
  createBackup,
  restoreBackup,
} from '../controllers/collaborationAndSyncController.js';
import { requireAuth } from '../middleware/auth.js';
import { requireValidId } from '../middleware/validate.js';

const router = Router();

router.get('/shared', requireAuth, getSharedGroups);
router.post('/shared', requireAuth, createSharedGroup);
router.post('/shared/:id/expenses', requireAuth, requireValidId('id'), addSharedExpense);
router.post('/shared/:id/expenses/:expenseId/settle', requireAuth, requireValidId('id'), settleSharedExpense);
router.delete('/shared/:id', requireAuth, requireValidId('id'), deleteSharedGroup);

router.get('/notifications', requireAuth, getNotifications);
router.post('/sync/push', requireAuth, pushSync);
router.get('/backups', requireAuth, listBackups);
router.post('/backups', requireAuth, createBackup);
router.post('/backups/:id/restore', requireAuth, requireValidId('id'), restoreBackup);

export default router;
