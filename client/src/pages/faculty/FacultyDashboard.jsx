import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../../components/Layout';
import { useAuth } from '../../context/AuthContext';
import { authAPI, courseAPI, attendanceAPI, marksAPI, syllabusAPI, userAPI, departmentAPI } from '../../services/api';
import { BookOpen, Upload, FileText, TrendingUp, UserCircle2, Mail, Phone, Building2, BadgeCheck } from 'lucide-react';
import '../../styles/Dashboard.css';

const FacultyDashboard = () => {
  const { user, setUser } = useAuth();
  const navigate = useNavigate();
  const coursesSectionRef = useRef(null);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [editingProfile, setEditingProfile] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileError, setProfileError] = useState('');
  const [profileSuccess, setProfileSuccess] = useState('');
  const [profileForm, setProfileForm] = useState({
    name: '',
    email: '',
    phone: '',
    department: ''
  });
  const [departments, setDepartments] = useState([]);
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

      const departmentsRes = await departmentAPI.getAll();
      setDepartments(departmentsRes.data || []);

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

  const openProfileModal = () => {
    setProfileError('');
    setProfileSuccess('');
    setEditingProfile(false);
    setProfileForm({
      name: user?.name || '',
      email: user?.email || '',
      phone: user?.phone || '',
      department: user?.department?._id || user?.department || ''
    });
    setShowProfileModal(true);
  };

  const closeProfileModal = () => {
    setEditingProfile(false);
    setProfileError('');
    setProfileSuccess('');
    setShowProfileModal(false);
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();

    if (!profileForm.name.trim()) {
      setProfileError('Name is required');
      return;
    }

    if (!profileForm.email.trim()) {
      setProfileError('Email is required');
      return;
    }

    if (!profileForm.department) {
      setProfileError('Department is required');
      return;
    }

    try {
      setSavingProfile(true);
      setProfileError('');

      const response = await authAPI.updateMe({
        name: profileForm.name.trim(),
        email: profileForm.email.trim(),
        phone: profileForm.phone.trim(),
        department: profileForm.department
      });

      setUser(response.data);
      setProfileSuccess('Profile updated successfully');
      setEditingProfile(false);
      setTimeout(() => setProfileSuccess(''), 2500);
    } catch (error) {
      setProfileError(error.response?.data?.message || 'Failed to update profile');
    } finally {
      setSavingProfile(false);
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

        <div className="profile-section">
          <div className="profile-card">
            <div className="profile-header">
              <button
                type="button"
                className="profile-avatar profile-avatar-button"
                onClick={openProfileModal}
                aria-label="View faculty profile details"
                title="View faculty profile details"
              >
                <UserCircle2 size={44} />
              </button>
              <div>
                <h2>{user.name}</h2>
                <p>{user.role?.toUpperCase()} PROFILE</p>
              </div>
              <button
                type="button"
                className={`profile-status profile-status-button ${user.isActive === false ? 'inactive' : 'active'}`}
                onClick={openProfileModal}
                aria-label="Open faculty profile details"
              >
                <BadgeCheck size={14} />
                {user.isActive === false ? 'Inactive' : 'Active'}
              </button>
            </div>

            <div className="profile-grid">
              <div className="profile-item">
                <Mail size={18} />
                <div>
                  <span>Email</span>
                  <strong>{user.email || 'N/A'}</strong>
                </div>
              </div>
              <div className="profile-item">
                <Building2 size={18} />
                <div>
                  <span>Department</span>
                  <strong>{user.department?.name || 'N/A'}</strong>
                </div>
              </div>
              <div className="profile-item">
                <BadgeCheck size={18} />
                <div>
                  <span>Employee ID</span>
                  <strong>{user.employeeId || 'N/A'}</strong>
                </div>
              </div>
              <div className="profile-item">
                <Phone size={18} />
                <div>
                  <span>Phone</span>
                  <strong>{user.phone || 'N/A'}</strong>
                </div>
              </div>
            </div>
          </div>
        </div>

        {showProfileModal && (
          <div className="dashboard-modal-overlay" onClick={closeProfileModal}>
            <div className="dashboard-modal-content" onClick={(event) => event.stopPropagation()}>
              <div className="dashboard-modal-header">
                <div>
                  <h2>Faculty Profile</h2>
                  <p>Detailed view of your account information</p>
                </div>
                <button type="button" className="dashboard-modal-close" onClick={closeProfileModal} aria-label="Close profile details">
                  ×
                </button>
              </div>

              {profileError && <div className="dashboard-profile-alert error">{profileError}</div>}
              {profileSuccess && <div className="dashboard-profile-alert success">{profileSuccess}</div>}

              <div className="dashboard-modal-profile">
                <div className="dashboard-modal-avatar">
                  <UserCircle2 size={54} />
                </div>
                <div>
                  <h3>{user?.name}</h3>
                  <p>{user.role?.toUpperCase()}</p>
                </div>
              </div>

              <form onSubmit={handleSaveProfile}>
                <div className="dashboard-modal-grid">
                  <div className="dashboard-modal-item dashboard-modal-item-editable">
                    <Mail size={18} />
                    <div>
                      <span>Email</span>
                      {editingProfile ? (
                        <input
                          type="email"
                          value={profileForm.email}
                          onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                          required
                        />
                      ) : (
                        <strong>{user.email || 'N/A'}</strong>
                      )}
                    </div>
                  </div>
                  <div className="dashboard-modal-item">
                    <Building2 size={18} />
                    <div>
                      <span>Department</span>
                      {editingProfile ? (
                        <select
                          value={profileForm.department}
                          onChange={(e) => setProfileForm({ ...profileForm, department: e.target.value })}
                          required
                        >
                          <option value="">Select Department</option>
                          {departments.map((department) => (
                            <option key={department._id} value={department._id}>
                              {department.name}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <strong>{user.department?.name || 'N/A'}</strong>
                      )}
                    </div>
                  </div>
                  <div className="dashboard-modal-item">
                    <BadgeCheck size={18} />
                    <div>
                      <span>Employee ID</span>
                      <strong>{user.employeeId || 'N/A'}</strong>
                    </div>
                  </div>
                  <div className="dashboard-modal-item dashboard-modal-item-editable">
                    <Phone size={18} />
                    <div>
                      <span>Phone</span>
                      {editingProfile ? (
                        <input
                          type="text"
                          value={profileForm.phone}
                          onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                          placeholder="Enter phone number"
                        />
                      ) : (
                        <strong>{user.phone || 'N/A'}</strong>
                      )}
                    </div>
                  </div>
                  <div className="dashboard-modal-item dashboard-modal-item-editable">
                    <UserCircle2 size={18} />
                    <div>
                      <span>Name</span>
                      {editingProfile ? (
                        <input
                          type="text"
                          value={profileForm.name}
                          onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                          required
                        />
                      ) : (
                        <strong>{user.name || 'N/A'}</strong>
                      )}
                    </div>
                  </div>
                  <div className="dashboard-modal-item">
                    <BadgeCheck size={18} />
                    <div>
                      <span>Status</span>
                      <strong>{user.isActive === false ? 'Inactive' : 'Active'}</strong>
                    </div>
                  </div>
                </div>

                <div className="dashboard-modal-actions">
                  <button type="button" className="btn-small btn-secondary" onClick={closeProfileModal}>
                    Close
                  </button>
                  {editingProfile ? (
                    <>
                      <button
                        type="button"
                        className="btn-small btn-secondary"
                        onClick={() => {
                          setEditingProfile(false);
                          setProfileForm({
                            name: user?.name || '',
                            email: user?.email || '',
                            phone: user?.phone || '',
                            department: user?.department?._id || user?.department || ''
                          });
                          setProfileError('');
                        }}
                        disabled={savingProfile}
                      >
                        Cancel
                      </button>
                      <button type="submit" className="btn-small" disabled={savingProfile}>
                        {savingProfile ? 'Saving...' : 'Save Changes'}
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      className="btn-small"
                      onClick={() => {
                        setEditingProfile(true);
                        setProfileError('');
                        setProfileSuccess('');
                      }}
                    >
                      Edit Profile
                    </button>
                  )}
                </div>
              </form>
            </div>
          </div>
        )}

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
