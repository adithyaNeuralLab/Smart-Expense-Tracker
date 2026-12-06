import { Router } from 'express';
import multer from 'multer';
import {
  getExpenses,
  createExpense,
  updateExpense,
  deleteExpense,
  bulkDeleteExpenses,
  importExpensesCsv,
} from '../controllers/expenseController.js';
import { requireAuth } from '../middleware/auth.js';
import { requireValidId } from '../middleware/validate.js';

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 2 * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, cb) => {
    const isCsv =
      file.originalname.toLowerCase().endsWith('.csv') ||
      file.mimetype === 'text/csv' ||
      file.mimetype === 'application/vnd.ms-excel' ||
      file.mimetype === 'text/plain';
    if (!isCsv) {
      return cb(new Error('Only CSV files are supported'));
    }
    cb(null, true);
  },
});

const router = Router();

router.get('/', requireAuth, getExpenses);
router.post('/', requireAuth, createExpense);
router.post('/bulk-delete', requireAuth, bulkDeleteExpenses);
router.post('/import', requireAuth, upload.single('file'), importExpensesCsv);
router.put('/:id', requireAuth, requireValidId('id'), updateExpense);
router.delete('/:id', requireAuth, requireValidId('id'), deleteExpense);

export default router;
