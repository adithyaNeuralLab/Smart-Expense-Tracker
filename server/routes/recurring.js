import { Router } from 'express';
import {
  getRecurring,
  createRecurring,
  updateRecurring,
  deleteRecurring,
  processDueRecurring,
} from '../controllers/recurringController.js';
import { requireAuth } from '../middleware/auth.js';
import { requireValidId } from '../middleware/validate.js';

const router = Router();

router.get('/', requireAuth, getRecurring);
router.post('/', requireAuth, createRecurring);
router.post('/process', requireAuth, processDueRecurring);
router.put('/:id', requireAuth, requireValidId('id'), updateRecurring);
router.delete('/:id', requireAuth, requireValidId('id'), deleteRecurring);

export default router;
