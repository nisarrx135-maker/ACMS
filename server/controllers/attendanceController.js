import Attendance from '../models/Attendance.js';
import Course from '../models/Course.js';
import User from '../models/User.js';

// @desc    Upload attendance
// @route   POST /api/attendance
// @access  Private/Faculty
export const uploadAttendance = async (req, res) => {
  try {
    const { course, date, students, classType } = req.body;

    // Check if this faculty already uploaded attendance for this course and date
    const existingAttendance = await Attendance.findOne({
      course,
      date,
      faculty: req.user._id
    });

    if (existingAttendance) {
      return res.status(400).json({ message: 'Attendance already uploaded for this date' });
    }

    const attendance = await Attendance.create({
      course,
      faculty: req.user._id,
      date,
      students,
      classType
    });

    // Update total classes in course
    await Course.findByIdAndUpdate(course, { $inc: { totalClasses: 1 } });

    const populatedAttendance = await Attendance.findById(attendance._id)
      .populate('course', 'name code')
      .populate('faculty', 'name email')
      .populate('students.student', 'name studentId');

    res.status(201).json(populatedAttendance);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get attendance records
// @route   GET /api/attendance
// @access  Private
export const getAttendance = async (req, res) => {
  try {
    const { course, faculty, startDate, endDate } = req.query;
    let query = {};

    if (course) query.course = course;
    if (faculty) query.faculty = faculty;
    if (startDate && endDate) {
      query.date = { $gte: new Date(startDate), $lte: new Date(endDate) };
    }

    const attendance = await Attendance.find(query)
      .populate('course', 'name code')
      .populate('faculty', 'name email')
      .populate('students.student', 'name studentId')
      .sort({ date: -1 });

    res.json(attendance);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get student attendance
// @route   GET /api/attendance/student/:studentId
// @access  Private
export const getStudentAttendance = async (req, res) => {
  try {
    const { course } = req.query;
    const studentId = req.params.studentId;

    const student = await User.findById(studentId).select('enrolledCourses department semester');
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    let allowedCourseIds = (student.enrolledCourses || []).map((id) => id.toString());

    // If explicit enrollments are missing, infer likely courses by department + semester.
    if (allowedCourseIds.length === 0 && student.department && student.semester) {
      const inferredCourses = await Course.find({
        department: student.department,
        semester: student.semester,
        isActive: true
      }).select('_id');

      allowedCourseIds = inferredCourses.map((c) => c._id.toString());
    }

    if (allowedCourseIds.length === 0) {
      return res.json({
        records: [],
        statistics: {}
      });
    }

    let query = { 'students.student': studentId };

    if (course) {
      if (!allowedCourseIds.includes(course.toString())) {
        return res.json({
          records: [],
          statistics: {}
        });
      }
      query.course = course;
    } else {
      query.course = { $in: allowedCourseIds };
    }

    const attendanceRecords = await Attendance.find(query)
      .populate('course', 'name code')
      .sort({ date: -1 });

    // Calculate attendance percentage
    const attendanceStats = {};

    attendanceRecords.forEach(record => {
      const courseId = record.course._id.toString();
      const courseName = record.course.name;

      if (!attendanceStats[courseId]) {
        attendanceStats[courseId] = {
          courseName,
          courseCode: record.course.code,
          totalClasses: 0,
          present: 0,
          absent: 0,
          late: 0
        };
      }

      const studentRecord = record.students.find(
        s => s.student.toString() === studentId
      );

      if (studentRecord) {
        attendanceStats[courseId].totalClasses++;
        if (studentRecord.status === 'present') attendanceStats[courseId].present++;
        if (studentRecord.status === 'absent') attendanceStats[courseId].absent++;
        if (studentRecord.status === 'late') attendanceStats[courseId].late++;
      }
    });

    // Calculate percentage
    Object.keys(attendanceStats).forEach(courseId => {
      const stats = attendanceStats[courseId];
      stats.percentage = ((stats.present + stats.late) / stats.totalClasses * 100).toFixed(2);
    });

    res.json({
      records: attendanceRecords,
      statistics: attendanceStats
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update attendance
// @route   PUT /api/attendance/:id
// @access  Private/Faculty
export const updateAttendance = async (req, res) => {
  try {
    const attendance = await Attendance.findById(req.params.id);

    if (!attendance) {
      return res.status(404).json({ message: 'Attendance not found' });
    }

    // Check if the faculty owns this attendance record
    if (attendance.faculty.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to update this attendance' });
    }

    const updatedAttendance = await Attendance.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    )
      .populate('course', 'name code')
      .populate('faculty', 'name email')
      .populate('students.student', 'name studentId');

    res.json(updatedAttendance);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete attendance
// @route   DELETE /api/attendance/:id
// @access  Private/Faculty/Admin
export const deleteAttendance = async (req, res) => {
  try {
    const attendance = await Attendance.findById(req.params.id);

    if (!attendance) {
      return res.status(404).json({ message: 'Attendance not found' });
    }

    // Check authorization
    if (attendance.faculty.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to delete this attendance' });
    }

    await attendance.deleteOne();

    // Decrement total classes in course
    await Course.findByIdAndUpdate(attendance.course, { $inc: { totalClasses: -1 } });

    res.json({ message: 'Attendance removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
