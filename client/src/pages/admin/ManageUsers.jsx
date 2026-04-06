import { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import { userAPI, departmentAPI, courseAPI } from '../../services/api';
import { Plus, Edit, Trash2, Users } from 'lucide-react';
import '../../styles/Management.css';

const ManageUsers = () => {
  const [users, setUsers] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [courses, setCourses] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [filterRole, setFilterRole] = useState('all');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'student',
    employeeId: '',
    studentId: '',
    department: '',
    semester: '',
    enrolledCourses: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, [filterRole]);

  const fetchData = async () => {
    try {
      const params = filterRole !== 'all' ? { role: filterRole } : {};
      const [usersRes, deptsRes, coursesRes] = await Promise.all([
        userAPI.getAll(params),
        departmentAPI.getAll(),
        courseAPI.getAll()
      ]);
      setUsers(usersRes.data);
      setDepartments(deptsRes.data);
      setCourses(coursesRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.department) {
      alert('Department is required');
      return;
    }

    if (formData.role === 'student' && !formData.semester) {
      alert('Semester is required for students');
      return;
    }

    try {
      const payload = Object.fromEntries(
        Object.entries({ ...formData }).filter(([, value]) => value !== '')
      );

      if (payload.semester !== undefined) {
        payload.semester = Number(payload.semester);
      }

      if (formData.role !== 'student') {
        delete payload.enrolledCourses;
      }

      if (editingUser) {
        delete payload.password; // Don't update password in edit mode unless changed
        await userAPI.update(editingUser._id, payload);
      } else {
        await userAPI.create(payload);
      }
      fetchData();
      handleCloseModal();
    } catch (error) {
      alert(error.response?.data?.message || 'Error saving user');
    }
  };

  const handleEdit = (user) => {
    setEditingUser(user);
    setFormData({
      name: user.name,
      email: user.email,
      password: '',
      role: user.role,
      employeeId: user.employeeId || '',
      studentId: user.studentId || '',
      department: user.department?._id || '',
      semester: user.semester || '',
      enrolledCourses: (user.enrolledCourses || []).map((course) => course._id || course)
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      try {
        await userAPI.delete(id);
        fetchData();
      } catch (error) {
        alert(error.response?.data?.message || 'Error deleting user');
      }
    }
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingUser(null);
    setFormData({
      name: '',
      email: '',
      password: '',
      role: 'student',
      employeeId: '',
      studentId: '',
      department: '',
      semester: '',
      enrolledCourses: []
    });
  };

  const availableCourses = courses.filter((course) => {
    if (!formData.department) {
      return true;
    }

    const courseDepartmentId = course.department?._id || course.department;
    return courseDepartmentId === formData.department;
  });

  if (loading) {
    return <Layout><div className="loading">Loading...</div></Layout>;
  }

  return (
    <Layout>
      <div className="management-page">
        <div className="page-header">
          <h1>
            <Users size={32} />
            Manage Users
          </h1>
          <div className="header-actions">
            <select 
              value={filterRole} 
              onChange={(e) => setFilterRole(e.target.value)} 
              className="filter-select"
            >
              <option value="all">All Roles</option>
              <option value="student">Students</option>
              <option value="faculty">Faculty</option>
              <option value="hod">HOD</option>
              <option value="admin">Admin</option>
            </select>
            <button onClick={() => setShowModal(true)} className="btn btn-primary">
              <Plus size={20} />
              Add User
            </button>
          </div>
        </div>

        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>ID</th>
                <th>Department</th>
                <th>Semester</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map(user => (
                <tr key={user._id}>
                  <td><strong>{user.name}</strong></td>
                  <td>{user.email}</td>
                  <td>
                    <span className={`status-badge ${user.role}`}>
                      {user.role}
                    </span>
                  </td>
                  <td>{user.employeeId || user.studentId || '-'}</td>
                  <td>{user.department?.name || '-'}</td>
                  <td>{user.semester || '-'}</td>
                  <td>
                    <div className="action-buttons">
                      <button onClick={() => handleEdit(user)} className="icon-btn">
                        <Edit size={18} />
                      </button>
                      <button onClick={() => handleDelete(user._id)} className="icon-btn delete">
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {showModal && (
          <div className="modal-overlay" onClick={handleCloseModal}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <h2>{editingUser ? 'Edit User' : 'Add User'}</h2>
              <form onSubmit={handleSubmit}>
                <div className="form-row">
                  <div className="form-group">
                    <label>Full Name *</label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      required
                      placeholder="John Doe"
                    />
                  </div>

                  <div className="form-group">
                    <label>Email *</label>
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      required
                      placeholder="user@college.edu"
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Role *</label>
                    <select
                      value={formData.role}
                      onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                      required
                    >
                      <option value="student">Student</option>
                      <option value="faculty">Faculty</option>
                      <option value="hod">HOD</option>
                      <option value="admin">Admin</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label>Password {editingUser ? '(Leave blank to keep current)' : '*'}</label>
                    <input
                      type="password"
                      value={formData.password}
                      onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                      required={!editingUser}
                      placeholder="••••••••"
                    />
                  </div>
                </div>

                <div className="form-row">
                  {(formData.role === 'faculty' || formData.role === 'hod') && (
                    <div className="form-group">
                      <label>Employee ID</label>
                      <input
                        type="text"
                        value={formData.employeeId}
                        onChange={(e) => setFormData({ ...formData, employeeId: e.target.value })}
                        placeholder="EMP001"
                      />
                    </div>
                  )}

                  {formData.role === 'student' && (
                    <div className="form-group">
                      <label>Student ID</label>
                      <input
                        type="text"
                        value={formData.studentId}
                        onChange={(e) => setFormData({ ...formData, studentId: e.target.value })}
                        placeholder="STU001"
                      />
                    </div>
                  )}
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Department *</label>
                    <select
                      value={formData.department}
                      onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                      required
                    >
                      <option value="">Select Department</option>
                      {departments.map(dept => (
                        <option key={dept._id} value={dept._id}>{dept.name}</option>
                      ))}
                    </select>
                    {departments.length === 0 && (
                      <small style={{ color: '#ef4444', marginTop: '0.25rem', display: 'block' }}>
                        No departments available. Please <a href="/admin/departments" style={{ color: '#667eea', textDecoration: 'underline' }}>create a department</a> first.
                      </small>
                    )}
                  </div>

                  {formData.role === 'student' && (
                    <div className="form-group">
                      <label>Semester *</label>
                      <select
                        value={formData.semester}
                        onChange={(e) => setFormData({ ...formData, semester: e.target.value })}
                        required={formData.role === 'student'}
                      >
                        <option value="">Select Semester</option>
                        {[1,2,3,4,5,6,7,8].map(sem => (
                          <option key={sem} value={sem}>{sem}</option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>

                {formData.role === 'student' && (
                  <div className="form-group">
                    <label>Assigned Courses</label>
                    <select
                      multiple
                      value={formData.enrolledCourses}
                      onChange={(e) => setFormData({
                        ...formData,
                        enrolledCourses: Array.from(e.target.selectedOptions, (option) => option.value)
                      })}
                      size={Math.min(Math.max(availableCourses.length, 4), 8)}
                    >
                      {availableCourses.map((course) => (
                        <option key={course._id} value={course._id}>
                          {course.code} - {course.name} (Sem {course.semester})
                        </option>
                      ))}
                    </select>
                    <small style={{ color: '#6b7280', marginTop: '0.25rem', display: 'block' }}>
                      Hold Ctrl or Cmd to select multiple courses. Attendance and marks will use these assigned courses.
                    </small>
                  </div>
                )}

                <div className="modal-actions">
                  <button type="button" onClick={handleCloseModal} className="btn btn-secondary">
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary">
                    {editingUser ? 'Update' : 'Create'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default ManageUsers;
