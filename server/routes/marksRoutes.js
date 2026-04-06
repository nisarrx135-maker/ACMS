import express from 'express';
import {
  submitMarks,
  getMarks,
  getStudentMarks,
  updateMarks,
  deleteMarks
} from '../controllers/marksController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.route('/')
  .post(protect, authorize('faculty', 'admin'), submitMarks)
  .get(protect, getMarks);

router.get('/my', protect, authorize('student'), async (req, res) => {
  try {
    const studentId = req.user._id;
    const Marks = (await import('../models/Marks.js')).default;
    
    const marksRecords = await Marks.find({ 'students.student': studentId })
      .populate('course', 'name code credits')
      .sort({ createdAt: -1 });

    const studentMarks = marksRecords.map(record => {
      const studentData = record.students.find(
        s => s.student.toString() === studentId.toString()
      );

      return {
        _id: record._id,
        course: record.course,
        examType: record.examType,
        semester: record.semester,
        academicYear: record.academicYear,
        maxMarks: record.maxMarks,
        marksObtained: studentData ? studentData.marksObtained : 0,
        percentage: studentData ? Number(((studentData.marksObtained / record.maxMarks) * 100).toFixed(2)) : 0,
        date: record.submittedAt
      };
    });

    res.json(studentMarks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/student/:studentId', protect, getStudentMarks);

router.route('/:id')
  .put(protect, authorize('faculty', 'admin'), updateMarks)
  .delete(protect, authorize('faculty', 'admin'), deleteMarks);

export default router;
