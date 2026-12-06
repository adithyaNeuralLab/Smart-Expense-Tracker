import { Router } from 'express';
import {
  getBudgets,
  createBudget,
  updateBudget,
  deleteBudget,
  copyPreviousMonthBudgets,
} from '../controllers/budgetController.js';
import { requireAuth } from '../middleware/auth.js';
import { requireValidId } from '../middleware/validate.js';

const router = Router();

router.get('/', requireAuth, getBudgets);
router.post('/', requireAuth, createBudget);
router.post('/copy-previous', requireAuth, copyPreviousMonthBudgets);
router.put('/:id', requireAuth, requireValidId('id'), updateBudget);
router.delete('/:id', requireAuth, requireValidId('id'), deleteBudget);

export default router;
