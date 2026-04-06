import { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import { complianceRuleAPI, departmentAPI, courseAPI } from '../../services/api';
import { Plus, Edit, Trash2, Shield } from 'lucide-react';
import '../../styles/Management.css';

const ManageComplianceRules = () => {
  const [rules, setRules] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [courses, setCourses] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingRule, setEditingRule] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    category: 'attendance',
    threshold: '',
    type: 'percentage',
    department: '',
    course: '',
    severity: 'medium',
    isActive: true
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [rulesRes, deptsRes, coursesRes] = await Promise.all([
        complianceRuleAPI.getAll(),
        departmentAPI.getAll(),
        courseAPI.getAll()
      ]);
      setRules(rulesRes.data);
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
    try {
      const payload = { ...formData };
      if (!payload.department) delete payload.department;
      if (!payload.course) delete payload.course;
      
      if (editingRule) {
        await complianceRuleAPI.update(editingRule._id, payload);
      } else {
        await complianceRuleAPI.create(payload);
      }
      fetchData();
      handleCloseModal();
    } catch (error) {
      alert(error.response?.data?.message || 'Error saving compliance rule');
    }
  };

  const handleEdit = (rule) => {
    setEditingRule(rule);
    setFormData({
      name: rule.name,
      description: rule.description,
      category: rule.category,
      threshold: rule.threshold,
      type: rule.type,
      department: rule.department?._id || '',
      course: rule.course?._id || '',
      severity: rule.severity,
      isActive: rule.isActive
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this compliance rule?')) {
      try {
        await complianceRuleAPI.delete(id);
        fetchData();
      } catch (error) {
        alert(error.response?.data?.message || 'Error deleting rule');
      }
    }
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingRule(null);
    setFormData({
      name: '',
      description: '',
      category: 'attendance',
      threshold: '',
      type: 'percentage',
      department: '',
      course: '',
      severity: 'medium',
      isActive: true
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
            <Shield size={32} />
            Compliance Rules
          </h1>
          <button onClick={() => setShowModal(true)} className="btn btn-primary">
            <Plus size={20} />
            Add Rule
          </button>
        </div>

        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Category</th>
                <th>Threshold</th>
                <th>Scope</th>
                <th>Severity</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {rules.map(rule => (
                <tr key={rule._id}>
                  <td><strong>{rule.name}</strong></td>
                  <td>
                    <span className={`status-badge ${rule.category}`}>
                      {rule.category}
                    </span>
                  </td>
                  <td>{rule.threshold}{rule.type === 'percentage' ? '%' : ''}</td>
                  <td>{rule.course?.code || rule.department?.code || 'All'}</td>
                  <td>
                    <span className={`status-badge ${rule.severity}`}>
                      {rule.severity}
                    </span>
                  </td>
                  <td>
                    <span className={`status-badge ${rule.isActive ? 'active' : 'inactive'}`}>
                      {rule.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td>
                    <div className="action-buttons">
                      <button onClick={() => handleEdit(rule)} className="icon-btn">
                        <Edit size={18} />
                      </button>
                      <button onClick={() => handleDelete(rule._id)} className="icon-btn delete">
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
              <h2>{editingRule ? 'Edit Compliance Rule' : 'Add Compliance Rule'}</h2>
              <form onSubmit={handleSubmit}>
                <div className="form-group">
                  <label>Rule Name *</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                    placeholder="Minimum Attendance Requirement"
                  />
                </div>

                <div className="form-group">
                  <label>Description *</label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    required
                    rows="3"
                    placeholder="Describe the compliance rule..."
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Category *</label>
                    <select
                      value={formData.category}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                      required
                    >
                      <option value="attendance">Attendance</option>
                      <option value="marks">Marks</option>
                      <option value="syllabus">Syllabus</option>
                      <option value="report">Report</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label>Severity *</label>
                    <select
                      value={formData.severity}
                      onChange={(e) => setFormData({ ...formData, severity: e.target.value })}
                      required
                    >
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                    </select>
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Threshold *</label>
                    <input
                      type="number"
                      value={formData.threshold}
                      onChange={(e) => setFormData({ ...formData, threshold: e.target.value })}
                      required
                      min="0"
                      max="100"
                      placeholder="75"
                    />
                  </div>

                  <div className="form-group">
                    <label>Type *</label>
                    <select
                      value={formData.type}
                      onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                      required
                    >
                      <option value="percentage">Percentage</option>
                      <option value="absolute">Absolute</option>
                    </select>
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Department (Optional)</label>
                    <select
                      value={formData.department}
                      onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                    >
                      <option value="">All Departments</option>
                      {departments.map(dept => (
                        <option key={dept._id} value={dept._id}>{dept.name}</option>
                      ))}
                    </select>
                  </div>

                  <div className="form-group">
                    <label>Course (Optional)</label>
                    <select
                      value={formData.course}
                      onChange={(e) => setFormData({ ...formData, course: e.target.value })}
                    >
                      <option value="">All Courses</option>
                      {courses.map(course => (
                        <option key={course._id} value={course._id}>{course.code} - {course.name}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="form-group">
                  <div className="checkbox-group">
                    <input
                      type="checkbox"
                      id="isActive"
                      checked={formData.isActive}
                      onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                    />
                    <label htmlFor="isActive">Active</label>
                  </div>
                </div>

                <div className="modal-actions">
                  <button type="button" onClick={handleCloseModal} className="btn btn-secondary">
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary">
                    {editingRule ? 'Update' : 'Create'}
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

export default ManageComplianceRules;
