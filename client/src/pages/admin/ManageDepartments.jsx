import { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import { departmentAPI, userAPI } from '../../services/api';
import { Plus, Edit, Trash2, Building2 } from 'lucide-react';
import '../../styles/Management.css';

const ManageDepartments = () => {
  const [departments, setDepartments] = useState([]);
  const [faculty, setFaculty] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingDept, setEditingDept] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    code: '',
    hod: '',
    description: ''
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [deptsRes, facultyRes] = await Promise.all([
        departmentAPI.getAll(),
        userAPI.getAll({ role: 'faculty' })
      ]);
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
    try {
      if (editingDept) {
        await departmentAPI.update(editingDept._id, formData);
      } else {
        await departmentAPI.create(formData);
      }
      fetchData();
      handleCloseModal();
    } catch (error) {
      alert(error.response?.data?.message || 'Error saving department');
    }
  };

  const handleEdit = (dept) => {
    setEditingDept(dept);
    setFormData({
      name: dept.name,
      code: dept.code,
      hod: dept.hod?._id || '',
      description: dept.description || ''
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this department?')) {
      try {
        await departmentAPI.delete(id);
        fetchData();
      } catch (error) {
        alert(error.response?.data?.message || 'Error deleting department');
      }
    }
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingDept(null);
    setFormData({ name: '', code: '', hod: '', description: '' });
  };

  if (loading) {
    return <Layout><div className="loading">Loading...</div></Layout>;
  }

  return (
    <Layout>
      <div className="management-page">
        <div className="page-header">
          <h1>
            <Building2 size={32} />
            Manage Departments
          </h1>
          <button onClick={() => setShowModal(true)} className="btn btn-primary">
            <Plus size={20} />
            Add Department
          </button>
        </div>

        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Code</th>
                <th>Name</th>
                <th>HOD</th>
                <th>Description</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {departments.map(dept => (
                <tr key={dept._id}>
                  <td><strong>{dept.code}</strong></td>
                  <td>{dept.name}</td>
                  <td>{dept.hod?.name || 'Not Assigned'}</td>
                  <td>{dept.description || '-'}</td>
                  <td>
                    <span className={`status-badge ${dept.isActive ? 'active' : 'inactive'}`}>
                      {dept.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td>
                    <div className="action-buttons">
                      <button onClick={() => handleEdit(dept)} className="icon-btn">
                        <Edit size={18} />
                      </button>
                      <button onClick={() => handleDelete(dept._id)} className="icon-btn delete">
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
              <h2>{editingDept ? 'Edit Department' : 'Add Department'}</h2>
              <form onSubmit={handleSubmit}>
                <div className="form-group">
                  <label>Department Code *</label>
                  <input
                    type="text"
                    value={formData.code}
                    onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                    required
                    placeholder="e.g., CS, ECE"
                  />
                </div>

                <div className="form-group">
                  <label>Department Name *</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                    placeholder="e.g., Computer Science"
                  />
                </div>

                <div className="form-group">
                  <label>HOD</label>
                  <select
                    value={formData.hod}
                    onChange={(e) => setFormData({ ...formData, hod: e.target.value })}
                  >
                    <option value="">Select HOD</option>
                    {faculty.map(f => (
                      <option key={f._id} value={f._id}>{f.name} ({f.employeeId})</option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label>Description</label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    rows="3"
                    placeholder="Department description..."
                  />
                </div>

                <div className="modal-actions">
                  <button type="button" onClick={handleCloseModal} className="btn btn-secondary">
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary">
                    {editingDept ? 'Update' : 'Create'}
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

export default ManageDepartments;
