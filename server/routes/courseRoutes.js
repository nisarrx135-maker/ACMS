import express from 'express';
import {
  getCourses,
  getCourse,
  createCourse,
  updateCourse,
  deleteCourse,
  getCoursesByFaculty
} from '../controllers/courseController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.route('/')
  .get(protect, getCourses)
  .post(protect, authorize('admin', 'hod'), createCourse);

router.get('/faculty/:facultyId', protect, getCoursesByFaculty);

router.route('/:id')
  .get(protect, getCourse)
  .put(protect, authorize('admin', 'hod'), updateCourse)
  .delete(protect, authorize('admin'), deleteCourse);

export default router;
