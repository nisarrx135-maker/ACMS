import express from 'express';
import {
  createUser,
  getUsers,
  getUser,
  updateUser,
  deleteUser,
  getFacultyByDepartment,
  getStudents
} from '../controllers/userController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.get('/', protect, authorize('admin', 'hod'), getUsers);
router.post('/', protect, authorize('admin'), createUser);
router.get('/students', protect, getStudents);
router.get('/faculty/department/:departmentId', protect, getFacultyByDepartment);

router.route('/:id')
  .get(protect, getUser)
  .put(protect, authorize('admin'), updateUser)
  .delete(protect, authorize('admin'), deleteUser);

export default router;
