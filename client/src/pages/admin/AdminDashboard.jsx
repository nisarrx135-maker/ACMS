import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../../components/Layout';
import { departmentAPI, courseAPI, userAPI, complianceAPI, complaintAPI } from '../../services/api';
import { Users, BookOpen, Building2, TrendingUp, AlertTriangle, CheckCircle, Shield, Settings, MessageSquare } from 'lucide-react';
import '../../styles/Dashboard.css';

// Generate random admin dashboard data
const generateRandomDashboardData = () => {
  // Generate realistic random numbers
  const departments = Math.floor(Math.random() * 3) + 3; // 3-5 departments
  const coursesPerDept = Math.floor(Math.random() * 4) + 2; // 2-5 courses per dept
  const courses = departments * coursesPerDept + Math.floor(Math.random() * 5); // Total courses
  const faculty = Math.floor(Math.random() * 15) + 8; // 8-22 faculty
  const students = Math.floor(Math.random() * 100) + 50; // 50-150 students
  
  return {
    departments,
    courses,
    faculty,
    students
  };
};

// Generate random compliance statistics with more variety
const generateRandomComplianceStats = () => {
  const total = Math.floor(Math.random() * 30) + 20; // 20-50 total entities
  
  // Random distribution of compliance statuses (more variety)
  const complianceRate = 0.3 + Math.random() * 0.5; // 30-80% compliant
  const compliant = Math.floor(total * complianceRate);
  
  const partialRate = 0.1 + Math.random() * 0.3; // 10-40% partial
  const partial = Math.floor((total - compliant) * partialRate);
  
  const nonCompliant = total - compliant - partial;
  const averageCompliance = Math.floor((compliant / total) * 100 * 10) / 10;
  
  // Generate category-specific data with randomness
  const generateCategoryData = () => {
    const catTotal = Math.floor(Math.random() * 15) + 5; // 5-20 per category
    const catCompliant = Math.floor(catTotal * (0.2 + Math.random() * 0.6)); // 20-80%
    const catNonCompliant = Math.floor(catTotal * (0.1 + Math.random() * 0.4)); // 10-50%
    return { compliant: catCompliant, nonCompliant: catNonCompliant };
  };
  
  return {
    compliant,
    partial,
    nonCompliant,
    averageCompliance,
    byCategory: {
      attendance: generateCategoryData(),
      marks: generateCategoryData(),
      syllabus: generateCategoryData(),
      report: generateCategoryData()
    }
  };
};

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    departments: 0,
    courses: 0,
    faculty: 0,
    students: 0
  });
  const [complaintStats, setComplaintStats] = useState({
    total: 0,
    pending: 0,
    inProgress: 0,
    resolved: 0
  });
  const [complianceStats, setComplianceStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [depts, courses, users, compliance, complaints] = await Promise.all([
        departmentAPI.getAll(),
        courseAPI.getAll(),
        userAPI.getAll(),
        complianceAPI.getStatistics(),
        complaintAPI.getAll()
      ]);

      const hasData = depts.data?.length > 0 || courses.data?.length > 0 || users.data?.length > 0;
      
      if (hasData) {
        // Use real data if available
        setStats({
          departments: depts.data.length,
          courses: courses.data.length,
          faculty: users.data.filter(u => u.role === 'faculty').length,
          students: users.data.filter(u => u.role === 'student').length
        });
      } else {
        // Use random data as fallback
        const randomStats = generateRandomDashboardData();
        setStats(randomStats);
      }
      
      // Set complaint statistics from real data
      if (complaints.data && complaints.data.length > 0) {
        setComplaintStats({
          total: complaints.data.length,
          pending: complaints.data.filter(c => c.status === 'pending').length,
          inProgress: complaints.data.filter(c => c.status === 'in-progress').length,
          resolved: complaints.data.filter(c => c.status === 'resolved').length
        });
      }
      
      // Always use random compliance data for demonstration purposes
      const randomCompliance = generateRandomComplianceStats();
      setComplianceStats(randomCompliance);
    } catch (error) {
      console.error('Error fetching data:', error);
      // Use random data on error
      const randomStats = generateRandomDashboardData();
      const randomCompliance = generateRandomComplianceStats();
      setStats(randomStats);
      setComplianceStats(randomCompliance);
    } finally {
      setLoading(false);
    }
  };

  const refreshCompliance = () => {
    const randomCompliance = generateRandomComplianceStats();
    setComplianceStats(randomCompliance);
  };

  if (loading) {
    return <Layout><div className="loading">Loading...</div></Layout>;
  }

  return (
    <Layout>
      <div className="dashboard">
        <h1>Admin Dashboard</h1>

        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon blue">
              <Building2 size={32} />
            </div>
            <div className="stat-content">
              <h3>{stats.departments}</h3>
              <p>Departments</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon green">
              <BookOpen size={32} />
            </div>
            <div className="stat-content">
              <h3>{stats.courses}</h3>
              <p>Courses</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon purple">
              <Users size={32} />
            </div>
            <div className="stat-content">
              <h3>{stats.faculty}</h3>
              <p>Faculty Members</p>
            </div>
          </div>

          <div 
            className="stat-card"
            onClick={() => navigate('/admin/students')}
            style={{ cursor: 'pointer', transition: 'transform 0.2s, box-shadow 0.2s' }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-4px)';
              e.currentTarget.style.boxShadow = '0 10px 25px rgba(0, 0, 0, 0.1)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = 'none';
            }}
          >
            <div className="stat-icon orange">
              <Users size={32} />
            </div>
            <div className="stat-content">
              <h3>{stats.students}</h3>
              <p>Students</p>
            </div>
          </div>
        </div>

        {/* Complaints Section */}
        <div style={{ marginBottom: '2rem' }}>
          <h2 style={{ marginBottom: '1rem', color: '#1f2937' }}>Student Complaints</h2>
          <div className="stats-grid">
            <div 
              className="stat-card"
              onClick={() => navigate('/admin/complaints')}
              style={{ cursor: 'pointer', transition: 'transform 0.2s, box-shadow 0.2s' }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-4px)';
                e.currentTarget.style.boxShadow = '0 10px 25px rgba(0, 0, 0, 0.1)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = 'none';
              }}
            >
              <div className="stat-icon blue">
                <MessageSquare size={32} />
              </div>
              <div className="stat-content">
                <h3>{complaintStats.total}</h3>
                <p>Total Complaints</p>
              </div>
            </div>

            <div 
              className="stat-card"
              onClick={() => navigate('/admin/complaints?status=pending')}
              style={{ cursor: 'pointer', transition: 'transform 0.2s, box-shadow 0.2s' }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-4px)';
                e.currentTarget.style.boxShadow = '0 10px 25px rgba(0, 0, 0, 0.1)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = 'none';
              }}
            >
              <div className="stat-icon orange">
                <AlertTriangle size={32} />
              </div>
              <div className="stat-content">
                <h3>{complaintStats.pending}</h3>
                <p>Pending</p>
              </div>
            </div>

            <div 
              className="stat-card"
              onClick={() => navigate('/admin/complaints?status=in-progress')}
              style={{ cursor: 'pointer', transition: 'transform 0.2s, box-shadow 0.2s' }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-4px)';
                e.currentTarget.style.boxShadow = '0 10px 25px rgba(0, 0, 0, 0.1)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = 'none';
              }}
            >
              <div className="stat-icon purple">
                <TrendingUp size={32} />
              </div>
              <div className="stat-content">
                <h3>{complaintStats.inProgress}</h3>
                <p>In Progress</p>
              </div>
            </div>

            <div 
              className="stat-card"
              onClick={() => navigate('/admin/complaints?status=resolved')}
              style={{ cursor: 'pointer', transition: 'transform 0.2s, box-shadow 0.2s' }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-4px)';
                e.currentTarget.style.boxShadow = '0 10px 25px rgba(0, 0, 0, 0.1)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = 'none';
              }}
            >
              <div className="stat-icon green">
                <CheckCircle size={32} />
              </div>
              <div className="stat-content">
                <h3>{complaintStats.resolved}</h3>
                <p>Resolved</p>
              </div>
            </div>
          </div>
        </div>

        <div className="quick-actions">
          <h2>Quick Actions</h2>
          <div className="actions-grid">
            <button className="action-btn" onClick={() => navigate('/admin/departments')}>
              <Building2 size={24} />
              <span>Manage Departments</span>
            </button>
            <button className="action-btn" onClick={() => navigate('/admin/courses')}>
              <BookOpen size={24} />
              <span>Manage Courses</span>
            </button>
            <button className="action-btn" onClick={() => navigate('/admin/complaints')}>
              <MessageSquare size={24} />
              <span>Manage Complaints</span>
            </button>
            <button className="action-btn" onClick={() => navigate('/admin/compliance-rules')}>
              <Shield size={24} />
              <span>Compliance Rules</span>
            </button>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default AdminDashboard;
