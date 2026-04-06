import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../../components/Layout';
import { useAuth } from '../../context/AuthContext';
import { courseAPI, attendanceAPI, marksAPI, syllabusAPI, userAPI } from '../../services/api';
import { BookOpen, Upload, FileText, TrendingUp } from 'lucide-react';
import '../../styles/Dashboard.css';

const FacultyDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const coursesSectionRef = useRef(null);
  const [courses, setCourses] = useState([]);
  const [studentsByCourse, setStudentsByCourse] = useState({});
  const [stats, setStats] = useState({
    totalCourses: 0,
    attendanceUploaded: 0,
    marksSubmitted: 0,
    syllabusUpdated: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, [user]);

  const fetchData = async () => {
    try {
      const coursesRes = await courseAPI.getByFaculty(user._id);
      const facultyCourses = coursesRes.data || [];
      setCourses(facultyCourses);

      const studentEntries = await Promise.all(
        facultyCourses.map(async (course) => {
          try {
            const studentsRes = await userAPI.getStudents({ course: course._id });
            const studentNames = (studentsRes.data || [])
              .filter((student) => student?._id)
              .map((student) => student.name || student.fullName || student.username || student.studentId)
              .filter(Boolean)
              .sort((a, b) => a.localeCompare(b));

            return [course._id, studentNames];
          } catch (error) {
            console.error(`Error loading students for ${course.code}:`, error);
            return [course._id, []];
          }
        })
      );

      setStudentsByCourse(Object.fromEntries(studentEntries));

      // Fetch stats
      const [attendance, marks, syllabus] = await Promise.all([
        attendanceAPI.getAll({ faculty: user._id }),
        marksAPI.getAll({ faculty: user._id }),
        syllabusAPI.getAll({ faculty: user._id })
      ]);

      setStats({
        totalCourses: facultyCourses.length,
        attendanceUploaded: attendance.data.length,
        marksSubmitted: marks.data.length,
        syllabusUpdated: syllabus.data.length
      });
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCardKeyDown = (event, path) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      navigate(path);
    }
  };

  const scrollToCourses = () => {
    coursesSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleCoursesCardKeyDown = (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      scrollToCourses();
    }
  };

  if (loading) {
    return <Layout><div className="loading">Loading...</div></Layout>;
  }

  return (
    <Layout>
      <div className="dashboard">
        <h1>Faculty Dashboard</h1>
        <p className="welcome-text">Welcome back, {user.name}!</p>

        <div className="stats-grid">
          <div
            className="stat-card clickable"
            role="button"
            tabIndex={0}
            onClick={scrollToCourses}
            onKeyDown={handleCoursesCardKeyDown}
            aria-label="Jump to My Courses section"
          >
            <div className="stat-icon blue">
              <BookOpen size={32} />
            </div>
            <div className="stat-content">
              <h3>{stats.totalCourses}</h3>
              <p>My Courses</p>
            </div>
          </div>

          <div
            className="stat-card clickable"
            role="button"
            tabIndex={0}
            onClick={() => navigate('/faculty/upload-attendance')}
            onKeyDown={(event) => handleCardKeyDown(event, '/faculty/upload-attendance')}
            aria-label="Open Attendance Records"
          >
            <div className="stat-icon green">
              <Upload size={32} />
            </div>
            <div className="stat-content">
              <h3>{stats.attendanceUploaded}</h3>
              <p>Attendance Records</p>
            </div>
          </div>

          <div
            className="stat-card clickable"
            role="button"
            tabIndex={0}
            onClick={() => navigate('/faculty/submit-marks')}
            onKeyDown={(event) => handleCardKeyDown(event, '/faculty/submit-marks')}
            aria-label="Open Submit Marks"
          >
            <div className="stat-icon purple">
              <TrendingUp size={32} />
            </div>
            <div className="stat-content">
              <h3>{stats.marksSubmitted}</h3>
              <p>Marks Submitted</p>
            </div>
          </div>

          <div
            className="stat-card clickable"
            role="button"
            tabIndex={0}
            onClick={() => navigate('/faculty/update-syllabus')}
            onKeyDown={(event) => handleCardKeyDown(event, '/faculty/update-syllabus')}
            aria-label="Open Update Syllabus"
          >
            <div className="stat-icon orange">
              <FileText size={32} />
            </div>
            <div className="stat-content">
              <h3>{stats.syllabusUpdated}</h3>
              <p>Syllabus Updates</p>
            </div>
          </div>
        </div>

        <div className="courses-section" ref={coursesSectionRef}>
          <h2>My Courses</h2>
          <div className="courses-grid">
            {courses.map(course => (
              <div key={course._id} className="course-card">
                <h3>{course.name}</h3>
                <p className="course-code">{course.code}</p>
                <p className="course-details">
                  Semester {course.semester} • {course.credits} Credits
                </p>
                <div className="course-enrolled">
                  <p className="course-enrolled-title">
                    Enrolled Students ({(studentsByCourse[course._id] || []).length})
                  </p>
                  {(studentsByCourse[course._id] || []).length > 0 ? (
                    <p className="course-enrolled-list">{studentsByCourse[course._id].join(', ')}</p>
                  ) : (
                    <p className="course-enrolled-empty">No enrolled students found for this course.</p>
                  )}
                </div>
                <div className="course-actions">
                  <button className="btn-small" onClick={() => navigate(`/faculty/upload-attendance?course=${course._id}`)}>
                    Upload Attendance
                  </button>
                  <button className="btn-small" onClick={() => navigate(`/faculty/submit-marks?course=${course._id}`)}>
                    Submit Marks
                  </button>
                  <button className="btn-small" onClick={() => navigate('/faculty/update-syllabus')}>
                    Update Syllabus
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="quick-actions">
          <h2>Quick Actions</h2>
          <div className="actions-grid">
            <button className="action-btn" onClick={() => navigate('/faculty/upload-attendance')}>
              <Upload size={24} />
              <span>Upload Attendance</span>
            </button>
            <button className="action-btn" onClick={() => navigate('/faculty/submit-marks')}>
              <TrendingUp size={24} />
              <span>Submit Marks</span>
            </button>
            <button className="action-btn" onClick={() => navigate('/faculty/update-syllabus')}>
              <BookOpen size={24} />
              <span>Update Syllabus</span>
            </button>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default FacultyDashboard;
