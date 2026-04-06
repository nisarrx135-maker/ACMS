import { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import { complaintAPI } from '../../services/api';
import { MessageSquare, Plus, AlertCircle } from 'lucide-react';
import '../../styles/Student.css';

const Complaints = () => {
  const [complaints, setComplaints] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    subject: '',
    description: '',
    category: 'academic'
  });
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchComplaints();
  }, []);

  const fetchComplaints = async () => {
    try {
      const response = await complaintAPI.getRandomComplaints(20);
      setComplaints(response.data);
    } catch (error) {
      console.error('Error fetching complaints:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      await complaintAPI.create(formData);
      alert('Complaint submitted successfully!');
      fetchComplaints();
      handleCloseModal();
    } catch (error) {
      alert(error.response?.data?.message || 'Error submitting complaint');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setFormData({
      subject: '',
      description: '',
      category: 'academic'
    });
  };

  if (loading) {
    return <Layout><div className="loading">Loading...</div></Layout>;
  }

  const pendingCount = complaints.filter(c => c.status === 'pending').length;
  const resolvedCount = complaints.filter(c => c.status === 'resolved').length;

  return (
    <Layout>
      <div className="student-page">
        <div className="page-header">
          <h1>
            <MessageSquare size={32} />
            All Complaints
          </h1>
          <button onClick={() => setShowModal(true)} className="btn btn-primary">
            <Plus size={20} />
            New Complaint
          </button>
        </div>

        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon" style={{ background: '#667eea' }}>
              <MessageSquare size={24} />
            </div>
            <div className="stat-content">
              <h3>{complaints.length}</h3>
              <p>Total Complaints</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon" style={{ background: '#f59e0b' }}>
              <AlertCircle size={24} />
            </div>
            <div className="stat-content">
              <h3>{pendingCount}</h3>
              <p>Pending</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon" style={{ background: '#10b981' }}>
              <MessageSquare size={24} />
            </div>
            <div className="stat-content">
              <h3>{resolvedCount}</h3>
              <p>Resolved</p>
            </div>
          </div>
        </div>

        <div className="complaints-section">
          <h2>Random Complaints</h2>
          {complaints.length === 0 ? (
            <div className="empty-state">
              <MessageSquare size={48} />
              <p>No complaints available</p>
            </div>
          ) : (
            <div className="complaints-list">
              {complaints.map(complaint => (
                <div key={complaint._id} className="complaint-card">
                  <div className="complaint-header">
                    <div>
                      <h3>{complaint.subject}</h3>
                      <div className="complaint-meta">
                        {complaint.student && (
                          <>
                            <span>By: {complaint.student.name} ({complaint.student.studentId})</span>
                            <span> • </span>
                          </>
                        )}
                        <span>Category: {complaint.category}</span>
                        <span> • </span>
                        <span>{new Date(complaint.createdAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                    <span className={`complaint-status ${complaint.status}`}>
                      {complaint.status === 'pending' && '⏳ Pending'}
                      {complaint.status === 'in-progress' && '🔄 In Progress'}
                      {complaint.status === 'resolved' && '✅ Resolved'}
                      {complaint.status === 'rejected' && '❌ Rejected'}
                    </span>
                  </div>

                  <div className="complaint-description">
                    {complaint.description}
                  </div>

                  {complaint.response && (
                    <div className="complaint-response">
                      <h4>Response:</h4>
                      <p>{complaint.response}</p>
                      {complaint.resolvedAt && (
                        <p className="complaint-meta" style={{ marginTop: '0.5rem' }}>
                          Resolved on {new Date(complaint.resolvedAt).toLocaleDateString()}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {showModal && (
          <div className="modal-overlay" onClick={handleCloseModal}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <h2>Submit New Complaint</h2>
              <form onSubmit={handleSubmit}>
                <div className="form-group">
                  <label>Category *</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    required
                  >
                    <option value="academic">Academic</option>
                    <option value="technical">Technical</option>
                    <option value="administrative">Administrative</option>
                    <option value="infrastructure">Infrastructure</option>
                    <option value="other">Other</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Subject *</label>
                  <input
                    type="text"
                    value={formData.subject}
                    onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                    required
                    placeholder="Brief subject of your complaint"
                  />
                </div>

                <div className="form-group">
                  <label>Description *</label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    required
                    rows="6"
                    placeholder="Describe your complaint in detail..."
                  />
                </div>

                <div className="modal-actions">
                  <button type="button" onClick={handleCloseModal} className="btn btn-secondary">
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary" disabled={submitting}>
                    {submitting ? 'Submitting...' : 'Submit Complaint'}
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

export default Complaints;
