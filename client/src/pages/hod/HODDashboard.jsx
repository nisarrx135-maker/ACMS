import { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import { useAuth } from '../../context/AuthContext';
import { complianceAPI } from '../../services/api';
import { Users, TrendingUp, AlertTriangle, CheckCircle } from 'lucide-react';
import '../../styles/Dashboard.css';

const HODDashboard = () => {
  const { user } = useAuth();
  const [complianceData, setComplianceData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, [user]);

  const fetchData = async () => {
    try {
      if (user.department?._id) {
        const response = await complianceAPI.getDepartmentCompliance(user.department._id);
        setComplianceData(response.data);
      }
    } catch (error) {
      console.error('Error fetching compliance data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <Layout><div className="loading">Loading...</div></Layout>;
  }

  const summary = complianceData?.summary || {};

  return (
    <Layout>
      <div className="dashboard">
        <h1>HOD Dashboard</h1>
        <p className="welcome-text">Department: {user.department?.name}</p>

        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon blue">
              <Users size={32} />
            </div>
            <div className="stat-content">
              <h3>{summary.totalFaculty || 0}</h3>
              <p>Faculty Members</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon green">
              <CheckCircle size={32} />
            </div>
            <div className="stat-content">
              <h3>{summary.compliant || 0}</h3>
              <p>Compliant</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon orange">
              <AlertTriangle size={32} />
            </div>
            <div className="stat-content">
              <h3>{summary.partial || 0}</h3>
              <p>Partial Compliance</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon red">
              <AlertTriangle size={32} />
            </div>
            <div className="stat-content">
              <h3>{summary.nonCompliant || 0}</h3>
              <p>Non-Compliant</p>
            </div>
          </div>
        </div>

        <div className="compliance-section">
          <h2>Department Compliance Status</h2>
          <div className="compliance-average">
            <div className="average-circle">
              <TrendingUp size={48} />
              <h2>{summary.averageCompliance?.toFixed(1) || 0}%</h2>
              <p>Average Compliance</p>
            </div>
          </div>

          {complianceData?.details && complianceData.details.length > 0 && (
            <div className="faculty-compliance-table">
              <h3>Faculty-wise Compliance</h3>
              <table>
                <thead>
                  <tr>
                    <th>Faculty</th>
                    <th>Course</th>
                    <th>Attendance</th>
                    <th>Marks</th>
                    <th>Syllabus</th>
                    <th>Report</th>
                    <th>Overall</th>
                  </tr>
                </thead>
                <tbody>
                  {complianceData.details.map(item => (
                    <tr key={item._id}>
                      <td>{item.faculty?.name || 'N/A'}</td>
                      <td>{item.course?.name || 'N/A'}</td>
                      <td>
                        <span className={`status-badge ${item.compliance.attendance.status}`}>
                          {item.compliance.attendance.status}
                        </span>
                      </td>
                      <td>
                        <span className={`status-badge ${item.compliance.marks.status}`}>
                          {item.compliance.marks.status}
                        </span>
                      </td>
                      <td>
                        <span className={`status-badge ${item.compliance.syllabus.status}`}>
                          {item.compliance.syllabus.status}
                        </span>
                      </td>
                      <td>
                        <span className={`status-badge ${item.compliance.report.status}`}>
                          {item.compliance.report.status}
                        </span>
                      </td>
                      <td>
                        <span className={`status-badge ${item.overallStatus}`}>
                          {item.overallPercentage.toFixed(0)}%
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="quick-actions">
          <h2>Quick Actions</h2>
          <div className="actions-grid">
            <button className="action-btn" onClick={() => window.location.href = '/hod/compliance'}>
              View Full Compliance Report
            </button>
            <button className="action-btn" onClick={() => window.location.href = '/hod/reminders'}>
              Send Reminders
            </button>
            <button className="action-btn" onClick={() => window.location.href = '/hod/faculty'}>
              View Faculty
            </button>
            <button className="action-btn" onClick={() => window.location.href = '/hod/courses'}>
              Manage Courses
            </button>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default HODDashboard;
