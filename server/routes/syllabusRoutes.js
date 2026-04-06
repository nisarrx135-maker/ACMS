import express from 'express';
import {
  updateSyllabusProgress,
  getSyllabusProgress,
  getLatestSyllabusProgress,
  deleteSyllabusProgress
} from '../controllers/syllabusController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.route('/')
  .post(protect, authorize('faculty'), updateSyllabusProgress)
  .get(protect, getSyllabusProgress);

router.get('/latest', protect, getLatestSyllabusProgress);

router.delete('/:id', protect, authorize('faculty', 'admin'), deleteSyllabusProgress);

export default router;
