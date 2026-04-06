import express from 'express';
import {
  createComplaint,
  getComplaints,
  getComplaint,
  updateComplaint,
  deleteComplaint,
  getRandomComplaints
} from '../controllers/complaintController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.route('/')
  .post(protect, authorize('student'), createComplaint)
  .get(protect, getComplaints);

router.route('/random')
  .get(protect, getRandomComplaints);

router.route('/:id')
  .get(protect, getComplaint)
  .put(protect, authorize('faculty', 'hod', 'admin'), updateComplaint)
  .delete(protect, deleteComplaint);

export default router;
