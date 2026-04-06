import { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import { marksAPI } from '../../services/api';
import { FileText, TrendingUp } from 'lucide-react';
import '../../styles/Student.css';

const ViewMarks = () => {
  const [marks, setMarks] = useState([]);
  const [summary, setSummary] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMarks();
  }, []);

  const fetchMarks = async () => {
    try {
      const response = await marksAPI.getMyMarks();
      setMarks(response.data);
      calculateSummary(response.data);
    } catch (error) {
      console.error('Error fetching marks:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateSummary = (data) => {
    const courseSummary = {};
    
    data.forEach(mark => {
      const courseId = mark.course._id;
      const courseName = `${mark.course.code} - ${mark.course.name}`;
      
      if (!courseSummary[courseId]) {
        courseSummary[courseId] = {
          name: courseName,
          marks: [],
          total: 0,
          obtained: 0,
          percentage: 0
        };
      }
      
      courseSummary[courseId].marks.push(mark);
      courseSummary[courseId].total += mark.maxMarks;
      courseSummary[courseId].obtained += mark.marksObtained;
    });

    // Calculate percentages
    Object.keys(courseSummary).forEach(courseId => {
      const course = courseSummary[courseId];
      course.percentage = course.total > 0 
        ? (course.obtained / course.total) * 100 
        : 0;
    });

    setSummary(courseSummary);
  };

  if (loading) {
    return <Layout><div className="loading">Loading...</div></Layout>;
  }

  const totalObtained = Object.values(summary).reduce((sum, c) => sum + c.obtained, 0);
  const totalMax = Object.values(summary).reduce((sum, c) => sum + c.total, 0);
  const overallPercentage = totalMax > 0 ? (totalObtained / totalMax) * 100 : 0;

  return (
    <Layout>
      <div className="student-page">
        <div className="page-header">
          <h1>
            <FileText size={32} />
            My Marks
          </h1>
        </div>

        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon" style={{ background: '#667eea' }}>
              <FileText size={24} />
            </div>
            <div className="stat-content">
              <h3>{Object.keys(summary).length}</h3>
              <p>Courses</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon" style={{ background: '#10b981' }}>
              <TrendingUp size={24} />
            </div>
            <div className="stat-content">
              <h3>{totalObtained}/{totalMax}</h3>
              <p>Total Marks</p>
            </div>
          </div>

          <div className="stat-card">
            <div className={`stat-icon ${overallPercentage >= 40 ? 'success' : 'danger'}`}>
              <TrendingUp size={24} />
            </div>
            <div className="stat-content">
              <h3>{overallPercentage.toFixed(1)}%</h3>
              <p>Overall Percentage</p>
            </div>
          </div>
        </div>

        <div className="courses-section">
          <h2>Course-wise Marks</h2>
          {Object.values(summary).map((course, index) => (
            <div key={index} className="course-card">
              <div className="course-header">
                <h3>{course.name}</h3>
                <span className={`percentage-badge ${course.percentage >= 40 ? 'success' : 'danger'}`}>
                  {course.percentage.toFixed(1)}%
                </span>
              </div>

              <div className="marks-table">
                <table>
                  <thead>
                    <tr>
                      <th>Exam Type</th>
                      <th>Obtained</th>
                      <th>Maximum</th>
                      <th>Percentage</th>
                      <th>Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {course.marks.map((mark) => (
                      <tr key={mark._id}>
                        <td>
                          <strong>
                            {mark.examType === 'mid1' && 'Mid Term 1'}
                            {mark.examType === 'mid2' && 'Mid Term 2'}
                            {mark.examType === 'final' && 'Final Exam'}
                            {mark.examType === 'assignment' && 'Assignment'}
                            {mark.examType === 'quiz' && 'Quiz'}
                          </strong>
                        </td>
                        <td>{mark.marksObtained}</td>
                        <td>{mark.maxMarks}</td>
                        <td>
                          <span className={`percentage-badge ${(mark.marksObtained / mark.maxMarks) * 100 >= 40 ? 'success' : 'danger'}`}>
                            {((mark.marksObtained / mark.maxMarks) * 100).toFixed(1)}%
                          </span>
                        </td>
                        <td>{new Date(mark.date).toLocaleDateString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="course-stats">
                <div className="stat">
                  <span className="label">Obtained:</span>
                  <span className="value">{course.obtained}</span>
                </div>
                <div className="stat">
                  <span className="label">Maximum:</span>
                  <span className="value">{course.total}</span>
                </div>
                <div className="stat">
                  <span className="label">Percentage:</span>
                  <span className="value">{course.percentage.toFixed(1)}%</span>
                </div>
              </div>

              <div className="progress-bar">
                <div 
                  className="progress-fill" 
                  style={{ 
                    width: `${course.percentage}%`,
                    background: course.percentage >= 40 ? '#10b981' : '#ef4444'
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

export default ViewMarks;
