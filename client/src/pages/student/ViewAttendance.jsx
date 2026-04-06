import { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import { attendanceAPI } from '../../services/api';
import { Calendar, TrendingUp, AlertCircle } from 'lucide-react';
import '../../styles/Student.css';

const ViewAttendance = () => {
  const [attendance, setAttendance] = useState([]);
  const [summary, setSummary] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAttendance();
  }, []);

  const fetchAttendance = async () => {
    try {
      const response = await attendanceAPI.getMyAttendance();
      setAttendance(response.data);
      calculateSummary(response.data);
    } catch (error) {
      console.error('Error fetching attendance:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateSummary = (data) => {
    const courseSummary = {};
    
    data.forEach(record => {
      const courseId = record.course._id;
      const courseName = `${record.course.code} - ${record.course.name}`;
      
      if (!courseSummary[courseId]) {
        courseSummary[courseId] = {
          name: courseName,
          present: 0,
          absent: 0,
          total: 0,
          percentage: 0
        };
      }
      
      const studentRecord = record.attendanceRecords.find(r => r.student === record.studentId);
      if (studentRecord) {
        if (studentRecord.status === 'present') {
          courseSummary[courseId].present++;
        } else {
          courseSummary[courseId].absent++;
        }
        courseSummary[courseId].total++;
      }
    });

    // Calculate percentages
    Object.keys(courseSummary).forEach(courseId => {
      const course = courseSummary[courseId];
      course.percentage = course.total > 0 
        ? (course.present / course.total) * 100 
        : 0;
    });

    setSummary(courseSummary);
  };

  if (loading) {
    return <Layout><div className="loading">Loading...</div></Layout>;
  }

  const overallPresent = Object.values(summary).reduce((sum, c) => sum + c.present, 0);
  const overallTotal = Object.values(summary).reduce((sum, c) => sum + c.total, 0);
  const overallPercentage = overallTotal > 0 ? (overallPresent / overallTotal) * 100 : 0;

  return (
    <Layout>
      <div className="student-page">
        <div className="page-header">
          <h1>
            <Calendar size={32} />
            My Attendance
          </h1>
        </div>

        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon" style={{ background: '#667eea' }}>
              <Calendar size={24} />
            </div>
            <div className="stat-content">
              <h3>{overallTotal}</h3>
              <p>Total Classes</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon" style={{ background: '#10b981' }}>
              <TrendingUp size={24} />
            </div>
            <div className="stat-content">
              <h3>{overallPresent}</h3>
              <p>Classes Attended</p>
            </div>
          </div>

          <div className="stat-card">
            <div className={`stat-icon ${overallPercentage >= 75 ? 'success' : 'danger'}`}>
              <TrendingUp size={24} />
            </div>
            <div className="stat-content">
              <h3>{overallPercentage.toFixed(1)}%</h3>
              <p>Overall Attendance</p>
            </div>
          </div>
        </div>

        {overallPercentage < 75 && (
          <div className="alert alert-warning">
            <AlertCircle size={20} />
            <p>Your attendance is below 75%. Please attend classes regularly to meet compliance requirements.</p>
          </div>
        )}

        <div className="courses-section">
          <h2>Course-wise Attendance</h2>
          {Object.values(summary).map((course, index) => (
            <div key={index} className="course-card">
              <div className="course-header">
                <h3>{course.name}</h3>
                <span className={`percentage-badge ${course.percentage >= 75 ? 'success' : 'danger'}`}>
                  {course.percentage.toFixed(1)}%
                </span>
              </div>
              
              <div className="course-stats">
                <div className="stat">
                  <span className="label">Present:</span>
                  <span className="value">{course.present}</span>
                </div>
                <div className="stat">
                  <span className="label">Absent:</span>
                  <span className="value">{course.absent}</span>
                </div>
                <div className="stat">
                  <span className="label">Total:</span>
                  <span className="value">{course.total}</span>
                </div>
              </div>

              <div className="progress-bar">
                <div 
                  className="progress-fill" 
                  style={{ 
                    width: `${course.percentage}%`,
                    background: course.percentage >= 75 ? '#10b981' : '#ef4444'
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </Layout>
  );
};

export default ViewAttendance;
