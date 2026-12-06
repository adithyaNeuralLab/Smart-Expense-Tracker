import { Router } from 'express';
import {
  getAccounts,
  createAccount,
  deleteAccount,
  transferBetweenAccounts,
  getDebts,
  createDebt,
  recordDebtPayment,
  deleteDebt,
  getNetWorth,
  createNetWorthItem,
  deleteNetWorthItem,
  getInvestments,
  createInvestment,
  deleteInvestment,
} from '../controllers/wealthController.js';
import { requireAuth } from '../middleware/auth.js';
import { requireValidId } from '../middleware/validate.js';

const router = Router();

router.get('/accounts', requireAuth, getAccounts);
router.post('/accounts', requireAuth, createAccount);
router.post('/accounts/transfer', requireAuth, transferBetweenAccounts);
router.delete('/accounts/:id', requireAuth, requireValidId('id'), deleteAccount);

router.get('/debts', requireAuth, getDebts);
router.post('/debts', requireAuth, createDebt);
router.post('/debts/:id/pay', requireAuth, requireValidId('id'), recordDebtPayment);
router.delete('/debts/:id', requireAuth, requireValidId('id'), deleteDebt);

router.get('/net-worth', requireAuth, getNetWorth);
router.post('/net-worth', requireAuth, createNetWorthItem);
router.delete('/net-worth/:id', requireAuth, requireValidId('id'), deleteNetWorthItem);

router.get('/investments', requireAuth, getInvestments);
router.post('/investments', requireAuth, createInvestment);
router.delete('/investments/:id', requireAuth, requireValidId('id'), deleteInvestment);

export default router;
