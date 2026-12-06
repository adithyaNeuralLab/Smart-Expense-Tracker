import { Router } from 'express';
import {
  getGoals,
  createGoal,
  updateGoal,
  deleteGoal,
  contributeToGoal,
} from '../controllers/goalController.js';
import { requireAuth } from '../middleware/auth.js';
import { requireValidId } from '../middleware/validate.js';

const router = Router();

router.get('/', requireAuth, getGoals);
router.post('/', requireAuth, createGoal);
router.post('/:id/contribute', requireAuth, requireValidId('id'), contributeToGoal);
router.put('/:id', requireAuth, requireValidId('id'), updateGoal);
router.delete('/:id', requireAuth, requireValidId('id'), deleteGoal);

export default router;
