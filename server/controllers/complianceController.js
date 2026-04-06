import ComplianceStatus from '../models/ComplianceStatus.js';
import Attendance from '../models/Attendance.js';
import Marks from '../models/Marks.js';
import SyllabusProgress from '../models/SyllabusProgress.js';
import AcademicReport from '../models/AcademicReport.js';
import Course from '../models/Course.js';
import Notification from '../models/Notification.js';

// Helper function to get current week number
const getCurrentWeekNumber = () => {
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 1);
  const diff = now - start;
  const oneWeek = 1000 * 60 * 60 * 24 * 7;
  return Math.floor(diff / oneWeek) + 1;
};

// Helper function to get current academic year
const getCurrentAcademicYear = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  
  if (month >= 6) { // July onwards
    return `${year}-${year + 1}`;
  } else {
    return `${year - 1}-${year}`;
  }
};

// @desc    Check attendance compliance
const checkAttendanceCompliance = async (faculty, course, weekNumber) => {
  const startOfWeek = new Date();
  startOfWeek.setDate(startOfWeek.getDate() - 7);

  const attendanceCount = await Attendance.countDocuments({
    faculty,
    course,
    date: { $gte: startOfWeek }
  });

  return {
    status: attendanceCount > 0 ? 'compliant' : 'non-compliant',
    lastUpdated: new Date(),
    details: `${attendanceCount} attendance record(s) uploaded this week`
  };
};

// @desc    Check marks compliance
const checkMarksCompliance = async (faculty, course) => {
  const now = new Date();
  
  const pendingMarks = await Marks.find({
    faculty,
    course,
    deadline: { $lt: now },
    submittedAt: { $exists: false }
  });

  const lateMarks = await Marks.find({
    faculty,
    course,
    isLate: true
  });

  if (pendingMarks.length > 0) {
    return {
      status: 'non-compliant',
      lastUpdated: new Date(),
      details: `${pendingMarks.length} pending marks submission(s)`
    };
  }

  if (lateMarks.length > 0) {
    return {
      status: 'partial',
      lastUpdated: new Date(),
      details: `${lateMarks.length} late submission(s)`
    };
  }

  return {
    status: 'compliant',
    lastUpdated: new Date(),
    details: 'All marks submitted on time'
  };
};

// @desc    Check syllabus compliance
const checkSyllabusCompliance = async (faculty, course, weekNumber) => {
  const latestProgress = await SyllabusProgress.findOne({
    faculty,
    course
  }).sort({ weekNumber: -1 });

  if (!latestProgress) {
    return {
      status: 'non-compliant',
      lastUpdated: new Date(),
      percentage: 0,
      details: 'No syllabus progress updated'
    };
  }

  const expectedProgress = (weekNumber / 16) * 100; // Assuming 16 weeks semester
  const actualProgress = latestProgress.completionPercentage;

  return {
    status: actualProgress >= expectedProgress * 0.9 ? 'compliant' : 'non-compliant',
    lastUpdated: latestProgress.updatedAt,
    percentage: actualProgress,
    details: `${actualProgress}% completed (expected: ${expectedProgress.toFixed(2)}%)`
  };
};

// @desc    Check report compliance
const checkReportCompliance = async (faculty, course) => {
  const now = new Date();
  
  const pendingReports = await AcademicReport.find({
    faculty,
    course,
    deadline: { $lt: now },
    status: 'pending'
  });

  const lateReports = await AcademicReport.find({
    faculty,
    course,
    isLate: true
  });

  if (pendingReports.length > 0) {
    return {
      status: 'non-compliant',
      lastUpdated: new Date(),
      details: `${pendingReports.length} pending report(s)`
    };
  }

  if (lateReports.length > 0) {
    return {
      status: 'partial',
      lastUpdated: new Date(),
      details: `${lateReports.length} late report(s)`
    };
  }

  return {
    status: 'compliant',
    lastUpdated: new Date(),
    details: 'All reports submitted on time'
  };
};

// @desc    Run compliance check for a faculty and course
// @route   POST /api/compliance/check
// @access  Private/System/Admin
export const runComplianceCheck = async (req, res) => {
  try {
    const { faculty, course } = req.body;
    const weekNumber = getCurrentWeekNumber();
    const academicYear = getCurrentAcademicYear();

    const courseData = await Course.findById(course);
    
    if (!courseData) {
      return res.status(404).json({ message: 'Course not found' });
    }

    // Check all compliance areas
    const attendanceCompliance = await checkAttendanceCompliance(faculty, course, weekNumber);
    const marksCompliance = await checkMarksCompliance(faculty, course);
    const syllabusCompliance = await checkSyllabusCompliance(faculty, course, weekNumber);
    const reportCompliance = await checkReportCompliance(faculty, course);

    // Find or create compliance status
    let complianceStatus = await ComplianceStatus.findOne({
      faculty,
      course,
      weekNumber,
      academicYear
    });

    if (complianceStatus) {
      // Update existing
      complianceStatus.compliance.attendance = attendanceCompliance;
      complianceStatus.compliance.marks = marksCompliance;
      complianceStatus.compliance.syllabus = syllabusCompliance;
      complianceStatus.compliance.report = reportCompliance;
    } else {
      // Create new
      complianceStatus = new ComplianceStatus({
        faculty,
        course,
        department: courseData.department,
        weekNumber,
        academicYear,
        compliance: {
          attendance: attendanceCompliance,
          marks: marksCompliance,
          syllabus: syllabusCompliance,
          report: reportCompliance
        }
      });
    }

    // Calculate overall compliance
    complianceStatus.calculateOverallCompliance();

    // Count violations
    let violations = 0;
    if (attendanceCompliance.status === 'non-compliant') violations++;
    if (marksCompliance.status === 'non-compliant') violations++;
    if (syllabusCompliance.status === 'non-compliant') violations++;
    if (reportCompliance.status === 'non-compliant') violations++;
    
    complianceStatus.violationCount = violations;

    await complianceStatus.save();

    // Send notifications for violations
    if (violations > 0) {
      const violationMessages = [];
      if (attendanceCompliance.status === 'non-compliant') 
        violationMessages.push('Attendance not uploaded');
      if (marksCompliance.status === 'non-compliant') 
        violationMessages.push('Marks submission pending');
      if (syllabusCompliance.status === 'non-compliant') 
        violationMessages.push('Syllabus progress behind schedule');
      if (reportCompliance.status === 'non-compliant') 
        violationMessages.push('Reports pending');

      await Notification.create({
        recipient: faculty,
        title: 'Compliance Violation Alert',
        message: `You have ${violations} compliance violation(s): ${violationMessages.join(', ')}`,
        type: 'violation',
        priority: 'high',
        relatedTo: {
          model: 'Course',
          id: course
        }
      });
    }

    const populatedStatus = await ComplianceStatus.findById(complianceStatus._id)
      .populate('faculty', 'name email')
      .populate('course', 'name code')
      .populate('department', 'name code');

    res.json(populatedStatus);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get compliance status
// @route   GET /api/compliance/status
// @access  Private
export const getComplianceStatus = async (req, res) => {
  try {
    const { faculty, course, department, weekNumber, academicYear } = req.query;
    let query = {};

    if (faculty) query.faculty = faculty;
    if (course) query.course = course;
    if (department) query.department = department;
    if (weekNumber) query.weekNumber = weekNumber;
    if (academicYear) query.academicYear = academicYear;

    const statuses = await ComplianceStatus.find(query)
      .populate('faculty', 'name email employeeId')
      .populate('course', 'name code')
      .populate('department', 'name code')
      .sort({ weekNumber: -1 });

    res.json(statuses);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get department compliance summary
// @route   GET /api/compliance/department/:departmentId
// @access  Private/HOD/Admin
export const getDepartmentCompliance = async (req, res) => {
  try {
    const weekNumber = getCurrentWeekNumber();
    const academicYear = getCurrentAcademicYear();

    const statuses = await ComplianceStatus.find({
      department: req.params.departmentId,
      academicYear
    })
      .populate('faculty', 'name email employeeId')
      .populate('course', 'name code')
      .sort({ weekNumber: -1 });

    // Calculate summary statistics
    const summary = {
      totalFaculty: new Set(statuses.map(s => s.faculty._id.toString())).size,
      totalCourses: new Set(statuses.map(s => s.course._id.toString())).size,
      compliant: statuses.filter(s => s.overallStatus === 'compliant').length,
      partial: statuses.filter(s => s.overallStatus === 'partial').length,
      nonCompliant: statuses.filter(s => s.overallStatus === 'non-compliant').length,
      averageCompliance: statuses.reduce((acc, s) => acc + s.overallPercentage, 0) / statuses.length || 0
    };

    res.json({
      summary,
      details: statuses
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get overall compliance statistics
// @route   GET /api/compliance/statistics
// @access  Private/Admin
export const getComplianceStatistics = async (req, res) => {
  try {
    const academicYear = getCurrentAcademicYear();

    const allStatuses = await ComplianceStatus.find({ academicYear });

    const statistics = {
      total: allStatuses.length,
      compliant: allStatuses.filter(s => s.overallStatus === 'compliant').length,
      partial: allStatuses.filter(s => s.overallStatus === 'partial').length,
      nonCompliant: allStatuses.filter(s => s.overallStatus === 'non-compliant').length,
      averageCompliance: allStatuses.reduce((acc, s) => acc + s.overallPercentage, 0) / allStatuses.length || 0,
      byCategory: {
        attendance: {
          compliant: allStatuses.filter(s => s.compliance.attendance.status === 'compliant').length,
          nonCompliant: allStatuses.filter(s => s.compliance.attendance.status === 'non-compliant').length
        },
        marks: {
          compliant: allStatuses.filter(s => s.compliance.marks.status === 'compliant').length,
          nonCompliant: allStatuses.filter(s => s.compliance.marks.status === 'non-compliant').length
        },
        syllabus: {
          compliant: allStatuses.filter(s => s.compliance.syllabus.status === 'compliant').length,
          nonCompliant: allStatuses.filter(s => s.compliance.syllabus.status === 'non-compliant').length
        },
        report: {
          compliant: allStatuses.filter(s => s.compliance.report.status === 'compliant').length,
          nonCompliant: allStatuses.filter(s => s.compliance.report.status === 'non-compliant').length
        }
      }
    };

    res.json(statistics);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
