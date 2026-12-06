import { Router } from 'express';
import {
  register,
  login,
  getProfile,
  updateProfile,
  changePassword,
  setup2FA,
  enable2FA,
  disable2FA,
  getSessions,
  revokeSession,
  exportAccountData,
  loadDemoData,
  deleteAccountPermanently,
} from '../controllers/authController.js';
import { requireAuth } from '../middleware/auth.js';
import { authLimiter } from '../middleware/security.js';
import { requireValidId } from '../middleware/validate.js';

const router = Router();

router.post('/register', authLimiter, register);
router.post('/login', authLimiter, login);
router.get('/profile', requireAuth, getProfile);
router.put('/profile', requireAuth, updateProfile);
router.put('/password', requireAuth, changePassword);
router.post('/2fa/setup', requireAuth, setup2FA);
router.post('/2fa/enable', requireAuth, enable2FA);
router.post('/2fa/disable', requireAuth, disable2FA);
router.get('/sessions', requireAuth, getSessions);
router.delete('/sessions/:id', requireAuth, requireValidId('id'), revokeSession);
router.get('/export-json', requireAuth, exportAccountData);
router.post('/load-demo', requireAuth, loadDemoData);
router.delete('/account', requireAuth, deleteAccountPermanently);

export default router;
