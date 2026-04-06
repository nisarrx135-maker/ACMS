import { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import { courseAPI, departmentAPI, userAPI } from '../../services/api';
import { Plus, Edit, Trash2, BookOpen } from 'lucide-react';
import '../../styles/Management.css';

const ManageCourses = () => {
  const [courses, setCourses] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [faculty, setFaculty] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingCourse, setEditingCourse] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    code: '',
    department: '',
    semester: '',
    credits: '',
    faculty: '',
    academicYear: '2025-2026'
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [coursesRes, deptsRes, facultyRes] = await Promise.all([
        courseAPI.getAll(),
        departmentAPI.getAll(),
        userAPI.getAll({ role: 'faculty' })
      ]);
      setCourses(coursesRes.data);
      setDepartments(deptsRes.data);
      setFaculty(facultyRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validate required fields
    if (!formData.name.trim()) {
      alert('Course name is required');
      return;
    }
    if (!formData.code.trim()) {
      alert('Course code is required');
      return;
    }
    if (!formData.department) {
      alert('Department is required');
      return;
    }
    if (!formData.semester) {
      alert('Semester is required');
      return;
    }
    if (!formData.credits) {
      alert('Credits is required');
      return;
    }
    
    try {
      if (editingCourse) {
        await courseAPI.update(editingCourse._id, formData);
      } else {
        await courseAPI.create(formData);
      }
      fetchData();
      handleCloseModal();
    } catch (error) {
      alert(error.response?.data?.message || 'Error saving course');
    }
  };

  const handleEdit = (course) => {
    setEditingCourse(course);
    setFormData({
      name: course.name,
      code: course.code,
      department: course.department._id,
      semester: course.semester,
      credits: course.credits,
      faculty: course.faculty?._id || '',
      academicYear: course.academicYear
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this course?')) {
      try {
        await courseAPI.delete(id);
        fetchData();
      } catch (error) {
        alert(error.response?.data?.message || 'Error deleting course');
      }
    }
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingCourse(null);
    setFormData({
      name: '',
      code: '',
      department: '',
      semester: '',
      credits: '',
      faculty: '',
      academicYear: '2025-2026'
    });
  };

  if (loading) {
    return <Layout><div className="loading">Loading...</div></Layout>;
  }

  return (
    <Layout>
      <div className="management-page">
        <div className="page-header">
          <h1>
            <BookOpen size={32} />
            Manage Courses
          </h1>
          <button onClick={() => setShowModal(true)} className="btn btn-primary">
            <Plus size={20} />
            Add Course
          </button>
        </div>

        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Code</th>
                <th>Name</th>
                <th>Department</th>
                <th>Semester</th>
                <th>Credits</th>
                <th>Faculty</th>
                <th>Academic Year</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {courses.map(course => (
                <tr key={course._id}>
                  <td><strong>{course.code}</strong></td>
                  <td>{course.name}</td>
                  <td>{course.department?.name}</td>
                  <td>{course.semester}</td>
                  <td>{course.credits}</td>
                  <td>{course.faculty?.name || 'Not Assigned'}</td>
                  <td>{course.academicYear}</td>
                  <td>
                    <div className="action-buttons">
                      <button onClick={() => handleEdit(course)} className="icon-btn">
                        <Edit size={18} />
                      </button>
                      <button onClick={() => handleDelete(course._id)} className="icon-btn delete">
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
              <h2>{editingCourse ? 'Edit Course' : 'Add Course'}</h2>
              <form onSubmit={handleSubmit}>
                <div className="form-row">
                  <div className="form-group">
                    <label>Course Code *</label>
                    <input
                      type="text"
                      value={formData.code}
                      onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                      required
                      placeholder="e.g., CS301"
                    />
                  </div>

                  <div className="form-group">
                    <label>Course Name *</label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      required
                      placeholder="e.g., Data Structures"
                    />
                  </div>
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

                  <div className="form-group">
                    <label>Semester *</label>
                    <select
                      value={formData.semester}
                      onChange={(e) => setFormData({ ...formData, semester: e.target.value })}
                      required
                    >
                      <option value="">Select Semester</option>
                      {[1,2,3,4,5,6,7,8].map(sem => (
                        <option key={sem} value={sem}>Semester {sem}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Credits *</label>
                    <input
                      type="number"
                      value={formData.credits}
                      onChange={(e) => setFormData({ ...formData, credits: e.target.value })}
                      required
                      min="1"
                      max="10"
                    />
                  </div>

                  <div className="form-group">
                    <label>Academic Year *</label>
                    <input
                      type="text"
                      value={formData.academicYear}
                      onChange={(e) => setFormData({ ...formData, academicYear: e.target.value })}
                      required
                      placeholder="2025-2026"
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label>Assign Faculty</label>
                  <select
                    value={formData.faculty}
                    onChange={(e) => setFormData({ ...formData, faculty: e.target.value })}
                  >
                    <option value="">Select Faculty</option>
                    {faculty.map(f => (
                      <option key={f._id} value={f._id}>{f.name} ({f.employeeId})</option>
                    ))}
                  </select>
                </div>

                <div className="modal-actions">
                  <button type="button" onClick={handleCloseModal} className="btn btn-secondary">
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary">
                    {editingCourse ? 'Update' : 'Create'}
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

export default ManageCourses;
