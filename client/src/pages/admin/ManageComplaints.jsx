import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import Layout from '../../components/Layout';
import { complaintAPI } from '../../services/api';
import { AlertTriangle, CheckCircle, Clock, Search, Edit2, ArrowLeft } from 'lucide-react';
import '../../styles/Management.css';

const ManageComplaints = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [complaints, setComplaints] = useState([]);
  const [filteredComplaints, setFilteredComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState(() => {
    const paramStatus = searchParams.get('status');
    return paramStatus || 'all';
  });
  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);
  const [updateStatus, setUpdateStatus] = useState('');
  const [updateResponse, setUpdateResponse] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchComplaints();
  }, []);

  useEffect(() => {
    filterComplaints();
  }, [complaints, searchTerm, statusFilter]);

  useEffect(() => {
    // Keep filter reflected in the URL without creating back-button history loops.
    const currentStatus = searchParams.get('status') || 'all';

    if (currentStatus === statusFilter) {
      return;
    }

    if (statusFilter && statusFilter !== 'all') {
      setSearchParams({ status: statusFilter }, { replace: true });
    } else {
      setSearchParams({}, { replace: true });
    }
  }, [statusFilter, searchParams, setSearchParams]);

  const fetchComplaints = async () => {
    try {
      setLoading(true);
      const response = await complaintAPI.getAll();
      setComplaints(response.data || []);
      setError('');
    } catch (err) {
      setError('Failed to fetch complaints');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const filterComplaints = () => {
    let filtered = complaints;

    // Filter by status
    if (statusFilter !== 'all') {
      filtered = filtered.filter(c => c.status === statusFilter);
    }

    // Filter by search term (student name, subject, or student ID)
    if (searchTerm) {
      filtered = filtered.filter(c =>
        c.student?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.student?.studentId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.subject?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    setFilteredComplaints(filtered);
  };

  const handleUpdateComplaint = async (complaintId) => {
    if (!updateStatus) {
      setError('Please select a status');
      return;
    }

    try {
      setUpdatingId(complaintId);
      const updateData = { status: updateStatus };
      
      if (updateResponse.trim()) {
        updateData.response = updateResponse;
      }

      const response = await complaintAPI.update(complaintId, updateData);
      
      setComplaints(complaints.map(c => c._id === complaintId ? response.data : c));
      setSelectedComplaint(null);
      setUpdateStatus('');
      setUpdateResponse('');
      setSuccess('Complaint updated successfully');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError('Failed to update complaint');
      console.error(err);
    } finally {
      setUpdatingId(null);
    }
  };

  const openEditModal = (complaint) => {
    setSelectedComplaint(complaint);
    setUpdateStatus(complaint.status);
    setUpdateResponse(complaint.response || '');
    setError('');
  };

  const closeEditModal = () => {
    setSelectedComplaint(null);
    setUpdateStatus('');
    setUpdateResponse('');
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'resolved':
        return <CheckCircle size={16} color="#10b981" />;
      case 'in-progress':
        return <Clock size={16} color="#f59e0b" />;
      case 'pending':
        return <AlertTriangle size={16} color="#ef4444" />;
      default:
        return <AlertTriangle size={16} color="#6b7280" />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'resolved':
        return '#dbeafe';
      case 'in-progress':
        return '#fef3c7';
      case 'pending':
        return '#fee2e2';
      case 'rejected':
        return '#f3f4f6';
      default:
        return '#f3f4f6';
    }
  };

  const getPriorityBadge = (priority) => {
    const colors = {
      high: '#dc2626',
      medium: '#f59e0b',
      low: '#10b981'
    };
    return (
      <span style={{
        padding: '0.25rem 0.75rem',
        borderRadius: '9999px',
        fontSize: '0.75rem',
        fontWeight: '600',
        backgroundColor: colors[priority] || '#6b7280',
        color: 'white'
      }}>
        {priority?.toUpperCase()}
      </span>
    );
  };

  if (loading) return <Layout><div className="loading">Loading complaints...</div></Layout>;

  return (
    <Layout>
      <div className="management-container">
        <div className="management-header">
          <button
            onClick={() => navigate(-1)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              padding: '0.75rem 1.5rem',
              backgroundColor: '#f3f4f6',
              color: '#1f2937',
              border: '1px solid #d1d5db',
              borderRadius: '4px',
              cursor: 'pointer',
              fontSize: '0.9rem',
              fontWeight: '500',
              marginBottom: '1rem',
              transition: 'background-color 0.2s'
            }}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#e5e7eb'}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#f3f4f6'}
          >
            <ArrowLeft size={18} />
            Back
          </button>
          <h1>Manage Student Complaints</h1>
          <div className="complaint-stats" style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
            <div style={{ fontSize: '0.9rem', color: '#666' }}>
              Total: <strong>{complaints.length}</strong>
            </div>
            <div style={{ fontSize: '0.9rem', color: '#10b981' }}>
              Resolved: <strong>{complaints.filter(c => c.status === 'resolved').length}</strong>
            </div>
            <div style={{ fontSize: '0.9rem', color: '#f59e0b' }}>
              In Progress: <strong>{complaints.filter(c => c.status === 'in-progress').length}</strong>
            </div>
            <div style={{ fontSize: '0.9rem', color: '#ef4444' }}>
              Pending: <strong>{complaints.filter(c => c.status === 'pending').length}</strong>
            </div>
          </div>
        </div>

        {error && <div style={{ color: '#dc2626', marginBottom: '1rem', padding: '0.75rem', backgroundColor: '#fee2e2', borderRadius: '4px' }}>{error}</div>}
        {success && <div style={{ color: '#10b981', marginBottom: '1rem', padding: '0.75rem', backgroundColor: '#dbeafe', borderRadius: '4px' }}>{success}</div>}

        <div className="filters-section" style={{ marginBottom: '2rem' }}>
          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
            <div style={{ flex: 1, minWidth: '250px' }}>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: '500' }}>
                Search by Name, ID, or Subject
              </label>
              <div style={{ position: 'relative' }}>
                <Search size={18} style={{ position: 'absolute', left: '0.75rem', top: '0.75rem', color: '#999' }} />
                <input
                  type="text"
                  placeholder="Search complaints..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '0.75rem 0.75rem 0.75rem 2.5rem',
                    border: '1px solid #ddd',
                    borderRadius: '4px',
                    fontSize: '0.875rem'
                  }}
                />
              </div>
            </div>

            <div style={{ flex: 1, minWidth: '200px' }}>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: '500' }}>
                Filter by Status
              </label>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  border: '1px solid #ddd',
                  borderRadius: '4px',
                  fontSize: '0.875rem',
                  cursor: 'pointer'
                }}
              >
                <option value="all">All Statuses</option>
                <option value="pending">Pending</option>
                <option value="in-progress">In Progress</option>
                <option value="resolved">Resolved</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>
          </div>
        </div>

        <div className="complaints-container">
          {filteredComplaints.length === 0 ? (
            <div style={{
              padding: '2rem',
              textAlign: 'center',
              color: '#999',
              backgroundColor: '#f9fafb',
              borderRadius: '4px'
            }}>
              No complaints found
            </div>
          ) : (
            <div style={{ display: 'grid', gap: '1rem' }}>
              {filteredComplaints.map((complaint) => (
                <div
                  key={complaint._id}
                  style={{
                    padding: '1.25rem',
                    border: '1px solid #e5e7eb',
                    borderRadius: '8px',
                    backgroundColor: getStatusColor(complaint.status),
                    transition: 'box-shadow 0.2s'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                        {getStatusIcon(complaint.status)}
                        <h3 style={{ margin: 0, color: '#1f2937', fontSize: '1.1rem' }}>{complaint.subject}</h3>
                      </div>
                      <p style={{ margin: '0.25rem 0', color: '#666', fontSize: '0.9rem' }}>
                        <strong>Student:</strong> {complaint.student?.name} ({complaint.student?.studentId})
                      </p>
                      <p style={{ margin: '0.25rem 0', color: '#666', fontSize: '0.9rem' }}>
                        <strong>Email:</strong> {complaint.student?.email}
                      </p>
                      <p style={{ margin: '0.25rem 0', color: '#666', fontSize: '0.9rem' }}>
                        <strong>Category:</strong> {complaint.category} | <strong>Priority:</strong> {getPriorityBadge(complaint.priority)}
                      </p>
                      <p style={{ margin: '0.5rem 0 0 0', color: '#555', fontSize: '0.9rem' }}>
                        <strong>Description:</strong> {complaint.description}
                      </p>
                      {complaint.course && (
                        <p style={{ margin: '0.25rem 0', color: '#666', fontSize: '0.9rem' }}>
                          <strong>Course:</strong> {complaint.course?.name}
                        </p>
                      )}
                      {complaint.response && (
                        <div style={{ marginTop: '0.75rem', padding: '0.75rem', backgroundColor: '#f3f4f6', borderRadius: '4px' }}>
                          <p style={{ margin: '0.25rem 0', color: '#666', fontSize: '0.85rem' }}>
                            <strong>Response:</strong> {complaint.response}
                          </p>
                          {complaint.respondedBy && (
                            <p style={{ margin: '0.25rem 0', color: '#999', fontSize: '0.8rem' }}>
                              By {complaint.respondedBy?.name} on {new Date(complaint.respondedAt).toLocaleDateString()}
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', alignItems: 'flex-end' }}>
                      <span style={{
                        padding: '0.5rem 0.75rem',
                        backgroundColor: complaint.status === 'resolved' ? '#d1fae5' : complaint.status === 'in-progress' ? '#fcd34d' : complaint.status === 'pending' ? '#fca5a5' : '#e5e7eb',
                        color: complaint.status === 'resolved' ? '#065f46' : complaint.status === 'in-progress' ? '#92400e' : complaint.status === 'pending' ? '#7f1d1d' : '#374151',
                        borderRadius: '4px',
                        fontSize: '0.8rem',
                        fontWeight: '600',
                        textTransform: 'uppercase'
                      }}>
                        {complaint.status}
                      </span>
                      <button
                        onClick={() => openEditModal(complaint)}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.5rem',
                          padding: '0.5rem 0.75rem',
                          backgroundColor: '#667eea',
                          color: 'white',
                          border: 'none',
                          borderRadius: '4px',
                          cursor: 'pointer',
                          fontSize: '0.8rem',
                          fontWeight: '500'
                        }}
                      >
                        <Edit2 size={14} />
                        Update
                      </button>
                    </div>
                  </div>
                  <div style={{ fontSize: '0.75rem', color: '#999', marginTop: '0.75rem' }}>
                    Submitted on {new Date(complaint.createdAt).toLocaleDateString()} at {new Date(complaint.createdAt).toLocaleTimeString()}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Edit Modal */}
        {selectedComplaint && (
          <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000
          }}>
            <div style={{
              backgroundColor: 'white',
              padding: '2rem',
              borderRadius: '8px',
              maxWidth: '600px',
              width: '90%',
              maxHeight: '90vh',
              overflowY: 'auto',
              boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)'
            }}>
              <h2 style={{ marginBottom: '1.5rem', color: '#1f2937' }}>Update Complaint Status</h2>

              <div style={{ marginBottom: '1.5rem' }}>
                <p style={{ margin: '0 0 0.5rem 0', fontSize: '0.9rem', color: '#666' }}>
                  <strong>Student:</strong> {selectedComplaint.student?.name}
                </p>
                <p style={{ margin: '0 0 0.5rem 0', fontSize: '0.9rem', color: '#666' }}>
                  <strong>Subject:</strong> {selectedComplaint.subject}
                </p>
                <p style={{ margin: '0', fontSize: '0.9rem', color: '#666' }}>
                  <strong>Current Status:</strong> {selectedComplaint.status}
                </p>
              </div>

              <div style={{ marginBottom: '1.5rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', fontWeight: '500' }}>
                  Update Status
                </label>
                <select
                  value={updateStatus}
                  onChange={(e) => setUpdateStatus(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    border: '1px solid #ddd',
                    borderRadius: '4px',
                    fontSize: '0.9rem',
                    cursor: 'pointer'
                  }}
                >
                  <option value="">Select status...</option>
                  <option value="pending">Pending</option>
                  <option value="in-progress">In Progress</option>
                  <option value="resolved">Resolved</option>
                  <option value="rejected">Rejected</option>
                </select>
              </div>

              <div style={{ marginBottom: '1.5rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', fontWeight: '500' }}>
                  Response (Optional)
                </label>
                <textarea
                  value={updateResponse}
                  onChange={(e) => setUpdateResponse(e.target.value)}
                  placeholder="Enter your response to the complaint..."
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    border: '1px solid #ddd',
                    borderRadius: '4px',
                    fontSize: '0.875rem',
                    minHeight: '120px',
                    fontFamily: 'inherit',
                    resize: 'vertical'
                  }}
                />
              </div>

              {error && <div style={{ color: '#dc2626', marginBottom: '1rem', padding: '0.75rem', backgroundColor: '#fee2e2', borderRadius: '4px', fontSize: '0.9rem' }}>{error}</div>}

              <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
                <button
                  onClick={closeEditModal}
                  style={{
                    padding: '0.75rem 1.5rem',
                    backgroundColor: '#e5e7eb',
                    color: '#1f2937',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    fontSize: '0.9rem',
                    fontWeight: '500'
                  }}
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleUpdateComplaint(selectedComplaint._id)}
                  disabled={updatingId !== null}
                  style={{
                    padding: '0.75rem 1.5rem',
                    backgroundColor: updatingId === selectedComplaint._id ? '#d1d5db' : '#667eea',
                    color: 'white',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: updatingId === selectedComplaint._id ? 'not-allowed' : 'pointer',
                    fontSize: '0.9rem',
                    fontWeight: '500'
                  }}
                >
                  {updatingId === selectedComplaint._id ? 'Updating...' : 'Update Complaint'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default ManageComplaints;
