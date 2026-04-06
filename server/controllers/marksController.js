import Marks from '../models/Marks.js';

// @desc    Submit marks
// @route   POST /api/marks
// @access  Private/Faculty
export const submitMarks = async (req, res) => {
  try {
    const { course, examType, semester, academicYear, maxMarks, students, deadline } = req.body;

    // Check if marks already exist
    const existingMarks = await Marks.findOne({ course, examType, semester, academicYear });

    if (existingMarks) {
      return res.status(400).json({ message: 'Marks already submitted for this exam' });
    }

    const marks = await Marks.create({
      course,
      faculty: req.user._id,
      examType,
      semester,
      academicYear,
      maxMarks,
      students,
      deadline
    });

    const populatedMarks = await Marks.findById(marks._id)
      .populate('course', 'name code')
      .populate('faculty', 'name email')
      .populate('students.student', 'name studentId');

    res.status(201).json(populatedMarks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get marks
// @route   GET /api/marks
// @access  Private
export const getMarks = async (req, res) => {
  try {
    const { course, faculty, examType, semester, academicYear } = req.query;
    let query = {};

    if (course) query.course = course;
    if (faculty) query.faculty = faculty;
    if (examType) query.examType = examType;
    if (semester) query.semester = semester;
    if (academicYear) query.academicYear = academicYear;

    const marks = await Marks.find(query)
      .populate('course', 'name code')
      .populate('faculty', 'name email')
      .populate('students.student', 'name studentId')
      .sort({ createdAt: -1 });

    res.json(marks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get student marks
// @route   GET /api/marks/student/:studentId
// @access  Private
export const getStudentMarks = async (req, res) => {
  try {
    const { course, semester } = req.query;
    const studentId = req.params.studentId;

    let query = { 'students.student': studentId };
    if (course) query.course = course;
    if (semester) query.semester = semester;

    const marksRecords = await Marks.find(query)
      .populate('course', 'name code credits')
      .sort({ createdAt: -1 });

    // Extract student-specific marks
    const studentMarks = marksRecords.map(record => {
      const studentData = record.students.find(
        s => s.student.toString() === studentId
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
        submittedAt: record.submittedAt
      };
    });

    res.json(studentMarks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update marks
// @route   PUT /api/marks/:id
// @access  Private/Faculty
export const updateMarks = async (req, res) => {
  try {
    const marks = await Marks.findById(req.params.id);

    if (!marks) {
      return res.status(404).json({ message: 'Marks not found' });
    }

    // Check authorization
    if (marks.faculty.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to update these marks' });
    }

    const updatedMarks = await Marks.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    )
      .populate('course', 'name code')
      .populate('faculty', 'name email')
      .populate('students.student', 'name studentId');

    res.json(updatedMarks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete marks
// @route   DELETE /api/marks/:id
// @access  Private/Faculty/Admin
export const deleteMarks = async (req, res) => {
  try {
    const marks = await Marks.findById(req.params.id);

    if (!marks) {
      return res.status(404).json({ message: 'Marks not found' });
    }

    // Check authorization
    if (marks.faculty.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to delete these marks' });
    }

    await marks.deleteOne();
    res.json({ message: 'Marks removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
