import { Router } from 'express';
import {
  deleteReport,
  generateReport,
  getMyReports,
  getReportById,
} from '../controllers/reportController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();

// All report endpoints require an authenticated user
router.use(protect);

router.post('/generate', generateReport);
router.get('/', getMyReports);
router.get('/:id', getReportById);
router.delete('/:id', deleteReport);

export default router;
