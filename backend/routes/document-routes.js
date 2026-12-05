import { Router } from 'express';
import multer from 'multer';
import rateLimit from 'express-rate-limit';
import { authMiddleware } from '../middleware/auth-middleware.js';
import {
  uploadDocument,
  listDocuments,
  getStats,
  getDocument,
  deleteDocument,
  chatWithDocument,
  generateForDocument,
} from '../controllers/document-controller.js';

const router = Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
});
const aiLimiter = rateLimit({ windowMs: 60 * 1000, max: 20 });

router.use(authMiddleware);
router.get('/stats', getStats);
router.get('/', listDocuments);
router.post('/upload', upload.single('file'), uploadDocument);
router.get('/:id', getDocument);
router.delete('/:id', deleteDocument);
router.post('/:id/chat', aiLimiter, chatWithDocument);
router.post('/:id/generate/:kind', aiLimiter, generateForDocument);
export default router;
