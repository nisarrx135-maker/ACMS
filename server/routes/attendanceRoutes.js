import express from 'express';
import {
  uploadAttendance,
  getAttendance,
  getStudentAttendance,
  updateAttendance,
  deleteAttendance
} from '../controllers/attendanceController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.route('/')
  .post(protect, authorize('faculty'), uploadAttendance)
  .get(protect, getAttendance);

router.get('/student/:studentId', protect, getStudentAttendance);

router.route('/:id')
  .put(protect, authorize('faculty', 'admin'), updateAttendance)
  .delete(protect, authorize('faculty', 'admin'), deleteAttendance);

export default router;
