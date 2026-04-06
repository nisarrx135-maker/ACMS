import cron from 'node-cron';
import Course from '../models/Course.js';
import User from '../models/User.js';
import ComplianceStatus from '../models/ComplianceStatus.js';
import Attendance from '../models/Attendance.js';
import Marks from '../models/Marks.js';
import SyllabusProgress from '../models/SyllabusProgress.js';
import AcademicReport from '../models/AcademicReport.js';
import Notification from '../models/Notification.js';

// Helper functions
const getCurrentWeekNumber = () => {
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 1);
  const diff = now - start;
  const oneWeek = 1000 * 60 * 60 * 24 * 7;
  return Math.floor(diff / oneWeek) + 1;
};

const getCurrentAcademicYear = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  
  if (month >= 6) {
    return `${year}-${year + 1}`;
  } else {
    return `${year - 1}-${year}`;
  }
};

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

  const expectedProgress = (weekNumber / 16) * 100;
  const actualProgress = latestProgress.completionPercentage;

  return {
    status: actualProgress >= expectedProgress * 0.9 ? 'compliant' : 'non-compliant',
    lastUpdated: latestProgress.updatedAt,
    percentage: actualProgress,
    details: `${actualProgress}% completed (expected: ${expectedProgress.toFixed(2)}%)`
  };
};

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

// Run compliance check for all active courses
const runAutomatedComplianceCheck = async () => {
  try {
    console.log('Running automated compliance check...');
    
    const weekNumber = getCurrentWeekNumber();
    const academicYear = getCurrentAcademicYear();

    const activeCourses = await Course.find({ isActive: true }).populate('faculty department');

    for (const course of activeCourses) {
      if (!course.faculty) continue;

      const faculty = course.faculty._id;
      const courseId = course._id;

      // Check all compliance areas
      const attendanceCompliance = await checkAttendanceCompliance(faculty, courseId, weekNumber);
      const marksCompliance = await checkMarksCompliance(faculty, courseId);
      const syllabusCompliance = await checkSyllabusCompliance(faculty, courseId, weekNumber);
      const reportCompliance = await checkReportCompliance(faculty, courseId);

      // Find or create compliance status
      let complianceStatus = await ComplianceStatus.findOne({
        faculty,
        course: courseId,
        weekNumber,
        academicYear
      });

      if (complianceStatus) {
        complianceStatus.compliance.attendance = attendanceCompliance;
        complianceStatus.compliance.marks = marksCompliance;
        complianceStatus.compliance.syllabus = syllabusCompliance;
        complianceStatus.compliance.report = reportCompliance;
      } else {
        complianceStatus = new ComplianceStatus({
          faculty,
          course: courseId,
          department: course.department,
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

      complianceStatus.calculateOverallCompliance();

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
          message: `Course: ${course.name}. You have ${violations} compliance violation(s): ${violationMessages.join(', ')}`,
          type: 'violation',
          priority: 'high',
          relatedTo: {
            model: 'Course',
            id: courseId
          }
        });
      }
    }

    console.log('Automated compliance check completed successfully');
  } catch (error) {
    console.error('Error in automated compliance check:', error);
  }
};

// Schedule compliance check to run every Monday at 8 AM
cron.schedule('0 8 * * 1', () => {
  console.log('Scheduled compliance check triggered');
  runAutomatedComplianceCheck();
});

// Also run daily at 6 PM for critical checks
cron.schedule('0 18 * * *', () => {
  console.log('Daily compliance check triggered');
  runAutomatedComplianceCheck();
});

console.log('Compliance cron jobs initialized');

export default runAutomatedComplianceCheck;
