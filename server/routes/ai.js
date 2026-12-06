import { Router } from 'express';
import multer from 'multer';
import {
  getAiAnalysis,
  categorizeText,
  chatWithAssistant,
  parseReceipt,
  previewStatementImport,
  confirmStatementImport,
  getSubscriptions,
  getCalendar,
  getGamification,
  completeChallengeDay,
} from '../controllers/aiController.js';
import { requireAuth } from '../middleware/auth.js';

const statementUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, cb) => {
    const name = file.originalname.toLowerCase();
    const ok = name.endsWith('.csv') || name.endsWith('.tsv') || name.endsWith('.xls') || name.endsWith('.xml') || name.endsWith('.pdf') || name.endsWith('.txt');
    if (!ok) return cb(new Error('Supported formats: CSV, TSV, Excel XML (.xls/.xml), PDF, TXT'));
    cb(null, true);
  },
});

const router = Router();

router.get('/analysis', requireAuth, getAiAnalysis);
router.post('/categorize', requireAuth, categorizeText);
router.post('/chat', requireAuth, chatWithAssistant);
router.post('/receipt-parse', requireAuth, parseReceipt);
router.post('/statement-preview', requireAuth, statementUpload.single('file'), previewStatementImport);
router.post('/statement-confirm', requireAuth, confirmStatementImport);
router.get('/subscriptions', requireAuth, getSubscriptions);
router.get('/calendar', requireAuth, getCalendar);
router.get('/gamification', requireAuth, getGamification);
router.post('/gamification/challenges/:challengeId/progress', requireAuth, completeChallengeDay);

export default router;
