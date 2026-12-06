import { Router } from 'express';
import {
  getIncomes,
  createIncome,
  updateIncome,
  deleteIncome,
  bulkDeleteIncomes,
} from '../controllers/incomeController.js';
import { requireAuth } from '../middleware/auth.js';
import { requireValidId } from '../middleware/validate.js';

const router = Router();

router.get('/', requireAuth, getIncomes);
router.post('/', requireAuth, createIncome);
router.post('/bulk-delete', requireAuth, bulkDeleteIncomes);
router.put('/:id', requireAuth, requireValidId('id'), updateIncome);
router.delete('/:id', requireAuth, requireValidId('id'), deleteIncome);

export default router;
