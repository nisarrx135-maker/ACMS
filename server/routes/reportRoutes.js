import express from 'express';
import {
  submitReport,
  getReports,
  getReport,
  updateReport,
  deleteReport,
  updateReportStatus
} from '../controllers/reportController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.route('/')
  .post(protect, authorize('faculty'), submitReport)
  .get(protect, getReports);

router.route('/:id')
  .get(protect, getReport)
  .put(protect, authorize('faculty', 'admin'), updateReport)
  .delete(protect, authorize('faculty', 'admin'), deleteReport);

router.put('/:id/status', protect, authorize('hod', 'admin'), updateReportStatus);

export default router;
