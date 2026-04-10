import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../../components/Layout';
import { userAPI, marksAPI, courseAPI, departmentAPI } from '../../services/api';
import { ArrowLeft, Search, Eye, Mail, Phone, Trash2, Edit3, GraduationCap, Plus } from 'lucide-react';
import '../../styles/Management.css';

const ManageStudents = () => {
  const navigate = useNavigate();
  const [students, setStudents] = useState([]);
  const [filteredStudents, setFilteredStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showStudentDetails, setShowStudentDetails] = useState(false);
  const [studentDetails, setStudentDetails] = useState(null);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [showMarksModal, setShowMarksModal] = useState(false);
  const [studentMarks, setStudentMarks] = useState([]);
  const [loadingMarks, setLoadingMarks] = useState(false);
  const [editingMark, setEditingMark] = useState(null);
  const [updatingMark, setUpdatingMark] = useState(false);
  const [showAddMarkForm, setShowAddMarkForm] = useState(false);
  const [courses, setCourses] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [newMark, setNewMark] = useState({
    course: '',
    examType: '',
    semester: '',
    academicYear: '',
    marksObtained: '',
    maxMarks: ''
  });
  const [addingMark, setAddingMark] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [showEditStudentModal, setShowEditStudentModal] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [savingStudent, setSavingStudent] = useState(false);
  const [editStudentForm, setEditStudentForm] = useState({
    name: '',
    email: '',
    studentId: '',
    phone: '',
    department: '',
    semester: '',
    isActive: true
  });

  useEffect(() => {
    fetchStudents();
    fetchDepartments();
  }, []);

  useEffect(() => {
    filterStudents();
  }, [students, searchTerm]);

  const fetchStudents = async () => {
    try {
      setLoading(true);
      const response = await userAPI.getAll({ role: 'student' });
      setStudents(response.data || []);
      setError('');
    } catch (err) {
      setError('Failed to fetch students');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchDepartments = async () => {
    try {
      const response = await departmentAPI.getAll();
      setDepartments(response.data || []);
    } catch (err) {
      console.error('Failed to fetch departments', err);
    }
  };

  const filterStudents = () => {
    let filtered = students;

    if (searchTerm) {
      filtered = filtered.filter(s =>
        s.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        s.studentId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        s.email?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    setFilteredStudents(filtered);
  };

  const openStudentDetails = (student) => {
    setStudentDetails(student);
    setShowStudentDetails(true);
  };

  const closeStudentDetails = () => {
    setShowStudentDetails(false);
    setStudentDetails(null);
  };

  const openEditStudentModal = (student) => {
    setEditingStudent(student);
    setEditStudentForm({
      name: student.name || '',
      email: student.email || '',
      studentId: student.studentId || '',
      phone: student.phone || '',
      department: student.department?._id || student.department || '',
      semester: student.semester || '',
      isActive: student.isActive !== false
    });
    setShowEditStudentModal(true);
  };

  const closeEditStudentModal = () => {
    setShowEditStudentModal(false);
    setEditingStudent(null);
    setEditStudentForm({
      name: '',
      email: '',
      studentId: '',
      phone: '',
      department: '',
      semester: '',
      isActive: true
    });
  };

  const handleUpdateStudent = async (e) => {
    e.preventDefault();

    if (!editingStudent) return;

    if (!editStudentForm.name.trim()) {
      setError('Student name is required');
      setTimeout(() => setError(''), 3000);
      return;
    }

    if (!editStudentForm.email.trim()) {
      setError('Student email is required');
      setTimeout(() => setError(''), 3000);
      return;
    }

    if (!editStudentForm.studentId.trim()) {
      setError('Roll number is required');
      setTimeout(() => setError(''), 3000);
      return;
    }

    if (!editStudentForm.department) {
      setError('Department is required');
      setTimeout(() => setError(''), 3000);
      return;
    }

    if (!editStudentForm.semester) {
      setError('Semester is required');
      setTimeout(() => setError(''), 3000);
      return;
    }

    try {
      setSavingStudent(true);

      const payload = {
        name: editStudentForm.name.trim(),
        email: editStudentForm.email.trim(),
        studentId: editStudentForm.studentId.trim(),
        phone: editStudentForm.phone.trim(),
        department: editStudentForm.department,
        semester: Number(editStudentForm.semester),
        isActive: editStudentForm.isActive,
        role: 'student'
      };

      const response = await userAPI.update(editingStudent._id, payload);
      const updatedStudent = response.data;

      setStudents((prevStudents) =>
        prevStudents.map((student) =>
          student._id === editingStudent._id ? updatedStudent : student
        )
      );

      if (studentDetails?._id === editingStudent._id) {
        setStudentDetails(updatedStudent);
      }

      setSuccessMessage('Student updated successfully');
      setTimeout(() => setSuccessMessage(''), 3000);
      closeEditStudentModal();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update student');
      setTimeout(() => setError(''), 3000);
      console.error(err);
    } finally {
      setSavingStudent(false);
    }
  };

  const handleDeleteStudent = async (studentId) => {
    if (window.confirm('Are you sure you want to delete this student?')) {
      try {
        await userAPI.delete(studentId);
        setStudents(students.filter(s => s._id !== studentId));
        setShowStudentDetails(false);
        setStudentDetails(null);
        setSuccessMessage('Student deleted successfully');
        setTimeout(() => setSuccessMessage(''), 3000);
      } catch (err) {
        setError('Failed to delete student');
        console.error(err);
      }
    }
  };

  const openMarksModal = async (student) => {
    setShowStudentDetails(false);
    setStudentDetails(null);
    setSelectedStudent(student);
    setShowMarksModal(true);
    setLoadingMarks(true);
    try {
      const [marksResponse, coursesResponse] = await Promise.all([
        marksAPI.getStudent(student._id),
        courseAPI.getAll()
      ]);
      setStudentMarks(marksResponse.data || []);
      setCourses(coursesResponse.data || []);
      setError('');
    } catch (err) {
      setError('Failed to fetch student marks');
      console.error(err);
    } finally {
      setLoadingMarks(false);
    }
  };

  const closeMarksModal = () => {
    setShowMarksModal(false);
    setSelectedStudent(null);
    setStudentMarks([]);
    setEditingMark(null);
    setShowAddMarkForm(false);
    setNewMark({
      course: '',
      examType: '',
      semester: '',
      academicYear: '',
      marksObtained: '',
      maxMarks: ''
    });
  };

  const startEditingMark = (mark) => {
    setEditingMark({
      ...mark,
      tempMarksObtained: mark.marksObtained
    });
  };

  const cancelEditingMark = () => {
    setEditingMark(null);
  };

  const handleUpdateMark = async () => {
    if (!editingMark) return;

    try {
      setUpdatingMark(true);
      
      // Fetch the complete marks record
      const marksResponse = await marksAPI.getAll({ _id: editingMark._id });
      if (!marksResponse.data || marksResponse.data.length === 0) {
        throw new Error('Marks record not found');
      }
      
      const marksRecord = marksResponse.data[0];
      
      // Update the specific student's marks in the students array
      const updatedStudents = marksRecord.students.map(s => {
        if (s.student._id === selectedStudent._id || s.student === selectedStudent._id) {
          return {
            ...s,
            student: s.student._id || s.student,
            marksObtained: parseFloat(editingMark.tempMarksObtained)
          };
        }
        return {
          ...s,
          student: s.student._id || s.student
        };
      });
      
      // Update the marks record
      await marksAPI.update(editingMark._id, {
        students: updatedStudents
      });
      
      // Refresh the marks list
      const response = await marksAPI.getStudent(selectedStudent._id);
      setStudentMarks(response.data || []);
      
      setEditingMark(null);
      setSuccessMessage('Marks updated successfully');
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err) {
      setError(err.message || 'Failed to update marks');
      console.error(err);
    } finally {
      setUpdatingMark(false);
    }
  };

  const handleAddMark = async () => {
    if (!newMark.course || !newMark.examType || !newMark.semester || !newMark.academicYear || !newMark.marksObtained || !newMark.maxMarks) {
      setError('Please fill in all fields');
      setTimeout(() => setError(''), 3000);
      return;
    }

    if (parseFloat(newMark.marksObtained) > parseFloat(newMark.maxMarks)) {
      setError('Marks obtained cannot exceed max marks');
      setTimeout(() => setError(''), 3000);
      return;
    }

    try {
      setAddingMark(true);
      
      // First check if marks entry already exists for this course/exam
      const checkResponse = await marksAPI.getAll({ 
        course: newMark.course, 
        examType: newMark.examType,
        semester: newMark.semester,
        academicYear: newMark.academicYear
      });
      
      if (checkResponse.data && checkResponse.data.length > 0) {
        // Marks entry exists, update it by adding this student
        const existingMark = checkResponse.data[0];
        const updatedStudents = [...existingMark.students, {
          student: selectedStudent._id,
          marksObtained: parseFloat(newMark.marksObtained)
        }];
        
        await marksAPI.update(existingMark._id, {
          students: updatedStudents
        });
      } else {
        // Create new marks entry
        await marksAPI.create({
          course: newMark.course,
          examType: newMark.examType,
          semester: parseInt(newMark.semester),
          academicYear: newMark.academicYear,
          maxMarks: parseFloat(newMark.maxMarks),
          students: [{
            student: selectedStudent._id,
            marksObtained: parseFloat(newMark.marksObtained)
          }],
          deadline: new Date() // Set current date as deadline
        });
      }
      
      // Refresh marks list
      const response = await marksAPI.getStudent(selectedStudent._id);
      setStudentMarks(response.data || []);
      
      setShowAddMarkForm(false);
      setNewMark({
        course: '',
        examType: '',
        semester: '',
        academicYear: '',
        marksObtained: '',
        maxMarks: ''
      });
      setSuccessMessage('Marks added successfully');
      
      // Navigate back to admin dashboard after a short delay
      setTimeout(() => {
        navigate('/admin');
      }, 1500);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add marks');
      console.error(err);
    } finally {
      setAddingMark(false);
    }
  };

  if (loading) {
    return <Layout><div className="loading">Loading students...</div></Layout>;
  }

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
          <h1>Manage Students</h1>
          <p style={{ color: '#666', marginTop: '0.5rem' }}>
            Total Students: <strong>{students.length}</strong>
          </p>
        </div>

        {error && (
          <div style={{ color: '#dc2626', marginBottom: '1rem', padding: '0.75rem', backgroundColor: '#fee2e2', borderRadius: '4px' }}>
            {error}
          </div>
        )}
        {successMessage && (
          <div style={{ color: '#10b981', marginBottom: '1rem', padding: '0.75rem', backgroundColor: '#dbeafe', borderRadius: '4px' }}>
            {successMessage}
          </div>
        )}

        <div style={{ marginBottom: '2rem' }}>
          <div style={{ position: 'relative', marginBottom: '1.5rem' }}>
            <Search size={18} style={{ position: 'absolute', left: '0.75rem', top: '0.75rem', color: '#999' }} />
            <input
              type="text"
              placeholder="Search by name, roll number, or email..."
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

          {filteredStudents.length === 0 ? (
            <div style={{
              padding: '2rem',
              textAlign: 'center',
              color: '#999',
              backgroundColor: '#f9fafb',
              borderRadius: '4px'
            }}>
              No students found
            </div>
          ) : (
            <div style={{
              overflowX: 'auto',
              border: '1px solid #e5e7eb',
              borderRadius: '8px',
              backgroundColor: 'white'
            }}>
              <table style={{
                width: '100%',
                borderCollapse: 'collapse',
                fontSize: '0.9rem'
              }}>
                <thead>
                  <tr style={{ backgroundColor: '#f9fafb', borderBottom: '2px solid #e5e7eb' }}>
                    <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600', color: '#1f2937' }}>Name</th>
                    <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600', color: '#1f2937' }}>Roll No</th>
                    <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600', color: '#1f2937' }}>Email</th>
                    <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600', color: '#1f2937' }}>Department</th>
                    <th style={{ padding: '1rem', textAlign: 'center', fontWeight: '600', color: '#1f2937' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredStudents.map((student, index) => (
                    <tr
                      key={student._id}
                      style={{
                        borderBottom: '1px solid #e5e7eb',
                        backgroundColor: index % 2 === 0 ? '#fff' : '#f9fafb',
                        transition: 'background-color 0.2s'
                      }}
                      onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f3f4f6'}
                      onMouseLeave={(e) => e.currentTarget.style.backgroundColor = index % 2 === 0 ? '#fff' : '#f9fafb'}
                    >
                      <td style={{ padding: '1rem' }}>
                        <button
                          onClick={() => openStudentDetails(student)}
                          style={{
                            color: '#667eea',
                            textDecoration: 'underline',
                            border: 'none',
                            backgroundColor: 'transparent',
                            cursor: 'pointer',
                            fontWeight: '500'
                          }}
                        >
                          {student.name}
                        </button>
                      </td>
                      <td style={{ padding: '1rem', color: '#666' }}>{student.studentId}</td>
                      <td style={{ padding: '1rem', color: '#666' }}>{student.email}</td>
                      <td style={{ padding: '1rem', color: '#666' }}>{student.department?.name || 'N/A'}</td>
                      <td style={{ padding: '1rem', textAlign: 'center' }}>
                        <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center' }}>
                          <button
                            onClick={() => openStudentDetails(student)}
                            title="View Details"
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              padding: '0.5rem',
                              backgroundColor: '#dbeafe',
                              color: '#0284c7',
                              border: 'none',
                              borderRadius: '4px',
                              cursor: 'pointer',
                              transition: 'background-color 0.2s'
                            }}
                            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#bfdbfe'}
                            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#dbeafe'}
                          >
                            <Eye size={18} />
                          </button>
                          <button
                            onClick={() => openMarksModal(student)}
                            title="View/Update Marks"
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              padding: '0.5rem',
                              backgroundColor: '#ddd6fe',
                              color: '#7c3aed',
                              border: 'none',
                              borderRadius: '4px',
                              cursor: 'pointer',
                              transition: 'background-color 0.2s'
                            }}
                            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#c4b5fd'}
                            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#ddd6fe'}
                          >
                            <GraduationCap size={18} />
                          </button>
                          <button
                            onClick={() => openEditStudentModal(student)}
                            title="Edit Student"
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              padding: '0.5rem',
                              backgroundColor: '#dcfce7',
                              color: '#15803d',
                              border: 'none',
                              borderRadius: '4px',
                              cursor: 'pointer',
                              transition: 'background-color 0.2s'
                            }}
                            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#bbf7d0'}
                            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#dcfce7'}
                          >
                            <Edit3 size={18} />
                          </button>
                          <button
                            onClick={() => handleDeleteStudent(student._id)}
                            title="Delete Student"
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              padding: '0.5rem',
                              backgroundColor: '#fee2e2',
                              color: '#dc2626',
                              border: 'none',
                              borderRadius: '4px',
                              cursor: 'pointer',
                              transition: 'background-color 0.2s'
                            }}
                            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#fecaca'}
                            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#fee2e2'}
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Student Details Modal */}
        {showStudentDetails && studentDetails && (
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
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <h2 style={{ margin: 0, color: '#1f2937' }}>Student Details</h2>
                <button
                  onClick={closeStudentDetails}
                  style={{
                    backgroundColor: 'transparent',
                    border: 'none',
                    fontSize: '1.5rem',
                    cursor: 'pointer',
                    color: '#666'
                  }}
                >
                  ×
                </button>
              </div>

              <div style={{ display: 'grid', gap: '1.5rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '600', color: '#666', marginBottom: '0.5rem' }}>
                    Full Name
                  </label>
                  <p style={{ margin: 0, fontSize: '1rem', color: '#1f2937' }}>{studentDetails.name}</p>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '600', color: '#666', marginBottom: '0.5rem' }}>
                    Roll Number
                  </label>
                  <p style={{ margin: 0, fontSize: '1rem', color: '#1f2937' }}>{studentDetails.studentId}</p>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '600', color: '#666', marginBottom: '0.5rem' }}>
                    Email
                  </label>
                  <a href={`mailto:${studentDetails.email}`} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#667eea', textDecoration: 'none' }}>
                    <Mail size={18} />
                    {studentDetails.email}
                  </a>
                </div>

                {studentDetails.phone && (
                  <div>
                    <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '600', color: '#666', marginBottom: '0.5rem' }}>
                      Phone
                    </label>
                    <a href={`tel:${studentDetails.phone}`} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#667eea', textDecoration: 'none' }}>
                      <Phone size={18} />
                      {studentDetails.phone}
                    </a>
                  </div>
                )}

                <div>
                  <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '600', color: '#666', marginBottom: '0.5rem' }}>
                    Department
                  </label>
                  <p style={{ margin: 0, fontSize: '1rem', color: '#1f2937' }}>{studentDetails.department?.name || 'N/A'}</p>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '600', color: '#666', marginBottom: '0.5rem' }}>
                    Status
                  </label>
                  <span style={{
                    display: 'inline-block',
                    padding: '0.5rem 1rem',
                    backgroundColor: studentDetails.isActive ? '#d1fae5' : '#fee2e2',
                    color: studentDetails.isActive ? '#065f46' : '#7f1d1d',
                    borderRadius: '4px',
                    fontSize: '0.9rem',
                    fontWeight: '600',
                    textTransform: 'uppercase'
                  }}>
                    {studentDetails.isActive ? 'Active' : 'Inactive'}
                  </span>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '600', color: '#666', marginBottom: '0.5rem' }}>
                    Date Joined
                  </label>
                  <p style={{ margin: 0, fontSize: '1rem', color: '#1f2937' }}>
                    {new Date(studentDetails.createdAt).toLocaleDateString()}
                  </p>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '2rem' }}>
                <button
                  onClick={closeStudentDetails}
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
                  Close
                </button>
                <button
                  onClick={() => {
                    closeStudentDetails();
                    openEditStudentModal(studentDetails);
                  }}
                  style={{
                    padding: '0.75rem 1.5rem',
                    backgroundColor: '#16a34a',
                    color: 'white',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    fontSize: '0.9rem',
                    fontWeight: '500'
                  }}
                >
                  Edit Student
                </button>
                <button
                  onClick={() => {
                    handleDeleteStudent(studentDetails._id);
                  }}
                  style={{
                    padding: '0.75rem 1.5rem',
                    backgroundColor: '#dc2626',
                    color: 'white',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    fontSize: '0.9rem',
                    fontWeight: '500'
                  }}
                >
                  Delete Student
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Edit Student Modal */}
        {showEditStudentModal && editingStudent && (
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
              maxWidth: '650px',
              width: '90%',
              maxHeight: '90vh',
              overflowY: 'auto',
              boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <h2 style={{ margin: 0, color: '#1f2937' }}>Edit Student</h2>
                <button
                  onClick={closeEditStudentModal}
                  disabled={savingStudent}
                  style={{
                    backgroundColor: 'transparent',
                    border: 'none',
                    fontSize: '1.5rem',
                    cursor: savingStudent ? 'not-allowed' : 'pointer',
                    color: '#666'
                  }}
                >
                  ×
                </button>
              </div>

              <form onSubmit={handleUpdateStudent}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.85rem', fontWeight: '600', color: '#666' }}>
                      Full Name *
                    </label>
                    <input
                      type="text"
                      value={editStudentForm.name}
                      onChange={(e) => setEditStudentForm({ ...editStudentForm, name: e.target.value })}
                      required
                      style={{
                        width: '100%',
                        padding: '0.75rem',
                        border: '1px solid #ddd',
                        borderRadius: '4px',
                        fontSize: '0.9rem'
                      }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.85rem', fontWeight: '600', color: '#666' }}>
                      Email *
                    </label>
                    <input
                      type="email"
                      value={editStudentForm.email}
                      onChange={(e) => setEditStudentForm({ ...editStudentForm, email: e.target.value })}
                      required
                      style={{
                        width: '100%',
                        padding: '0.75rem',
                        border: '1px solid #ddd',
                        borderRadius: '4px',
                        fontSize: '0.9rem'
                      }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.85rem', fontWeight: '600', color: '#666' }}>
                      Roll Number *
                    </label>
                    <input
                      type="text"
                      value={editStudentForm.studentId}
                      onChange={(e) => setEditStudentForm({ ...editStudentForm, studentId: e.target.value })}
                      required
                      style={{
                        width: '100%',
                        padding: '0.75rem',
                        border: '1px solid #ddd',
                        borderRadius: '4px',
                        fontSize: '0.9rem'
                      }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.85rem', fontWeight: '600', color: '#666' }}>
                      Phone
                    </label>
                    <input
                      type="text"
                      value={editStudentForm.phone}
                      onChange={(e) => setEditStudentForm({ ...editStudentForm, phone: e.target.value })}
                      style={{
                        width: '100%',
                        padding: '0.75rem',
                        border: '1px solid #ddd',
                        borderRadius: '4px',
                        fontSize: '0.9rem'
                      }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.85rem', fontWeight: '600', color: '#666' }}>
                      Department *
                    </label>
                    <select
                      value={editStudentForm.department}
                      onChange={(e) => setEditStudentForm({ ...editStudentForm, department: e.target.value })}
                      required
                      style={{
                        width: '100%',
                        padding: '0.75rem',
                        border: '1px solid #ddd',
                        borderRadius: '4px',
                        fontSize: '0.9rem'
                      }}
                    >
                      <option value="">Select Department</option>
                      {departments.map((department) => (
                        <option key={department._id} value={department._id}>
                          {department.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.85rem', fontWeight: '600', color: '#666' }}>
                      Semester *
                    </label>
                    <select
                      value={editStudentForm.semester}
                      onChange={(e) => setEditStudentForm({ ...editStudentForm, semester: e.target.value })}
                      required
                      style={{
                        width: '100%',
                        padding: '0.75rem',
                        border: '1px solid #ddd',
                        borderRadius: '4px',
                        fontSize: '0.9rem'
                      }}
                    >
                      <option value="">Select Semester</option>
                      {[1, 2, 3, 4, 5, 6, 7, 8].map((sem) => (
                        <option key={sem} value={sem}>Semester {sem}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.85rem', fontWeight: '600', color: '#666' }}>
                      Status
                    </label>
                    <select
                      value={editStudentForm.isActive ? 'active' : 'inactive'}
                      onChange={(e) => setEditStudentForm({ ...editStudentForm, isActive: e.target.value === 'active' })}
                      style={{
                        width: '100%',
                        padding: '0.75rem',
                        border: '1px solid #ddd',
                        borderRadius: '4px',
                        fontSize: '0.9rem'
                      }}
                    >
                      <option value="active">Active</option>
                      <option value="inactive">Inactive</option>
                    </select>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '2rem' }}>
                  <button
                    type="button"
                    onClick={closeEditStudentModal}
                    disabled={savingStudent}
                    style={{
                      padding: '0.75rem 1.5rem',
                      backgroundColor: '#e5e7eb',
                      color: '#1f2937',
                      border: 'none',
                      borderRadius: '4px',
                      cursor: savingStudent ? 'not-allowed' : 'pointer',
                      fontSize: '0.9rem',
                      fontWeight: '500'
                    }}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={savingStudent}
                    style={{
                      padding: '0.75rem 1.5rem',
                      backgroundColor: savingStudent ? '#9ca3af' : '#16a34a',
                      color: 'white',
                      border: 'none',
                      borderRadius: '4px',
                      cursor: savingStudent ? 'not-allowed' : 'pointer',
                      fontSize: '0.9rem',
                      fontWeight: '500'
                    }}
                  >
                    {savingStudent ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Marks Management Modal */}
        {showMarksModal && selectedStudent && (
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
              maxWidth: '800px',
              width: '90%',
              maxHeight: '90vh',
              overflowY: 'auto',
              boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <h2 style={{ margin: 0, color: '#1f2937' }}>Manage Marks - {selectedStudent.name}</h2>
                <button
                  onClick={closeMarksModal}
                  style={{
                    backgroundColor: 'transparent',
                    border: 'none',
                    fontSize: '1.5rem',
                    cursor: 'pointer',
                    color: '#666'
                  }}
                >
                  ×
                </button>
              </div>

              <div style={{ marginBottom: '1.5rem', padding: '1rem', backgroundColor: '#f9fafb', borderRadius: '4px' }}>
                <p style={{ margin: '0 0 0.5rem 0', fontSize: '0.9rem', color: '#666' }}>
                  <strong>Student:</strong> {selectedStudent.name} ({selectedStudent.studentId})
                </p>
                <p style={{ margin: 0, fontSize: '0.9rem', color: '#666' }}>
                  <strong>Department:</strong> {selectedStudent.department?.name || 'N/A'}
                </p>
              </div>

              {/* Add Mark Button */}
              {!showAddMarkForm && (
                <div style={{ marginBottom: '1.5rem' }}>
                  <button
                    onClick={() => setShowAddMarkForm(true)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem',
                      padding: '0.75rem 1.5rem',
                      backgroundColor: '#10b981',
                      color: 'white',
                      border: 'none',
                      borderRadius: '4px',
                      cursor: 'pointer',
                      fontSize: '0.9rem',
                      fontWeight: '500'
                    }}
                  >
                    <Plus size={18} />
                    Add New Mark
                  </button>
                </div>
              )}

              {/* Add Mark Form */}
              {showAddMarkForm && (
                <div style={{
                  marginBottom: '1.5rem',
                  padding: '1.5rem',
                  backgroundColor: '#f9fafb',
                  borderRadius: '8px',
                  border: '2px solid #10b981'
                }}>
                  <h3 style={{ margin: '0 0 1rem 0', color: '#1f2937' }}>Add New Mark</h3>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                    <div>
                      <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.85rem', fontWeight: '600', color: '#666' }}>
                        Course
                      </label>
                      <select
                        value={newMark.course}
                        onChange={(e) => setNewMark({ ...newMark, course: e.target.value })}
                        style={{
                          width: '100%',
                          padding: '0.75rem',
                          border: '1px solid #ddd',
                          borderRadius: '4px',
                          fontSize: '0.9rem'
                        }}
                      >
                        <option value="">Select Course</option>
                        {courses.map(course => (
                          <option key={course._id} value={course._id}>
                            {course.name} ({course.code})
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.85rem', fontWeight: '600', color: '#666' }}>
                        Exam Type
                      </label>
                      <select
                        value={newMark.examType}
                        onChange={(e) => setNewMark({ ...newMark, examType: e.target.value })}
                        style={{
                          width: '100%',
                          padding: '0.75rem',
                          border: '1px solid #ddd',
                          borderRadius: '4px',
                          fontSize: '0.9rem'
                        }}
                      >
                        <option value="">Select Type</option>
                        <option value="internal1">Internal 1</option>
                        <option value="internal2">Internal 2</option>
                        <option value="internal3">Internal 3</option>
                        <option value="assignment">Assignment</option>
                        <option value="quiz">Quiz</option>
                      </select>
                    </div>
                    <div>
                      <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.85rem', fontWeight: '600', color: '#666' }}>
                        Semester
                      </label>
                      <input
                        type="number"
                        value={newMark.semester}
                        onChange={(e) => setNewMark({ ...newMark, semester: e.target.value })}
                        min="1"
                        max="8"
                        placeholder="1"
                        style={{
                          width: '100%',
                          padding: '0.75rem',
                          border: '1px solid #ddd',
                          borderRadius: '4px',
                          fontSize: '0.9rem'
                        }}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.85rem', fontWeight: '600', color: '#666' }}>
                        Academic Year
                      </label>
                      <input
                        type="text"
                        value={newMark.academicYear}
                        onChange={(e) => setNewMark({ ...newMark, academicYear: e.target.value })}
                        placeholder="2025-2026"
                        style={{
                          width: '100%',
                          padding: '0.75rem',
                          border: '1px solid #ddd',
                          borderRadius: '4px',
                          fontSize: '0.9rem'
                        }}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.85rem', fontWeight: '600', color: '#666' }}>
                        Marks Obtained
                      </label>
                      <input
                        type="number"
                        value={newMark.marksObtained}
                        onChange={(e) => setNewMark({ ...newMark, marksObtained: e.target.value })}
                        min="0"
                        placeholder="0"
                        style={{
                          width: '100%',
                          padding: '0.75rem',
                          border: '1px solid #ddd',
                          borderRadius: '4px',
                          fontSize: '0.9rem'
                        }}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.85rem', fontWeight: '600', color: '#666' }}>
                        Max Marks
                      </label>
                      <input
                        type="number"
                        value={newMark.maxMarks}
                        onChange={(e) => setNewMark({ ...newMark, maxMarks: e.target.value })}
                        min="0"
                        placeholder="100"
                        style={{
                          width: '100%',
                          padding: '0.75rem',
                          border: '1px solid #ddd',
                          borderRadius: '4px',
                          fontSize: '0.9rem'
                        }}
                      />
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                    <button
                      onClick={handleAddMark}
                      disabled={addingMark}
                      style={{
                        padding: '0.75rem 1.5rem',
                        backgroundColor: addingMark ? '#d1d5db' : '#10b981',
                        color: 'white',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: addingMark ? 'not-allowed' : 'pointer',
                        fontSize: '0.9rem',
                        fontWeight: '500'
                      }}
                    >
                      {addingMark ? 'Adding...' : 'Add Mark'}
                    </button>
                    <button
                      onClick={() => {
                        setShowAddMarkForm(false);
                        setNewMark({
                          course: '',
                          examType: '',
                          semester: '',
                          academicYear: '',
                          marksObtained: '',
                          maxMarks: ''
                        });
                      }}
                      disabled={addingMark}
                      style={{
                        padding: '0.75rem 1.5rem',
                        backgroundColor: '#e5e7eb',
                        color: '#1f2937',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: addingMark ? 'not-allowed' : 'pointer',
                        fontSize: '0.9rem',
                        fontWeight: '500'
                      }}
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}

              {loadingMarks ? (
                <div style={{ textAlign: 'center', padding: '2rem', color: '#666' }}>
                  Loading marks...
                </div>
              ) : null}

              {!loadingMarks && studentMarks.length === 0 && !showAddMarkForm && (
                <div style={{
                  textAlign: 'center',
                  padding: '2rem',
                  backgroundColor: '#f9fafb',
                  borderRadius: '4px',
                  color: '#999'
                }}>
                  No marks found for this student
                </div>
              )}

              {!loadingMarks && studentMarks.length > 0 && (
                <div style={{ overflowX: 'auto' }}>
                  <table style={{
                    width: '100%',
                    borderCollapse: 'collapse',
                    fontSize: '0.9rem'
                  }}>
                    <thead>
                      <tr style={{ backgroundColor: '#f9fafb', borderBottom: '2px solid #e5e7eb' }}>
                        <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600', color: '#1f2937' }}>Course</th>
                        <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600', color: '#1f2937' }}>Exam Type</th>
                        <th style={{ padding: '1rem', textAlign: 'center', fontWeight: '600', color: '#1f2937' }}>Marks Obtained</th>
                        <th style={{ padding: '1rem', textAlign: 'center', fontWeight: '600', color: '#1f2937' }}>Max Marks</th>
                        <th style={{ padding: '1rem', textAlign: 'center', fontWeight: '600', color: '#1f2937' }}>Percentage</th>
                        <th style={{ padding: '1rem', textAlign: 'center', fontWeight: '600', color: '#1f2937' }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {studentMarks.map((mark, index) => (
                        <tr
                          key={mark._id}
                          style={{
                            borderBottom: '1px solid #e5e7eb',
                            backgroundColor: index % 2 === 0 ? '#fff' : '#f9fafb'
                          }}
                        >
                          <td style={{ padding: '1rem', color: '#666' }}>
                            {mark.course?.name || 'N/A'}
                          </td>
                          <td style={{ padding: '1rem', color: '#666' }}>
                            {mark.examType || 'N/A'}
                          </td>
                          <td style={{ padding: '1rem', textAlign: 'center' }}>
                            {editingMark && editingMark._id === mark._id ? (
                              <input
                                type="number"
                                value={editingMark.tempMarksObtained}
                                onChange={(e) => setEditingMark({
                                  ...editingMark,
                                  tempMarksObtained: e.target.value
                                })}
                                min="0"
                                max={mark.maxMarks}
                                style={{
                                  width: '80px',
                                  padding: '0.5rem',
                                  border: '1px solid #667eea',
                                  borderRadius: '4px',
                                  textAlign: 'center'
                                }}
                              />
                            ) : (
                              <span style={{ fontWeight: '600', color: '#1f2937' }}>
                                {mark.marksObtained}
                              </span>
                            )}
                          </td>
                          <td style={{ padding: '1rem', textAlign: 'center', color: '#666' }}>
                            {mark.maxMarks}
                          </td>
                          <td style={{ padding: '1rem', textAlign: 'center' }}>
                            {(() => {
                              const percentageValue = Number(mark.percentage ?? 0);
                              const safePercentage = Number.isFinite(percentageValue) ? percentageValue : 0;
                              return (
                            <span style={{
                              padding: '0.25rem 0.75rem',
                              borderRadius: '4px',
                              backgroundColor: safePercentage >= 75 ? '#d1fae5' : safePercentage >= 50 ? '#fef3c7' : '#fee2e2',
                              color: safePercentage >= 75 ? '#065f46' : safePercentage >= 50 ? '#92400e' : '#7f1d1d',
                              fontWeight: '600'
                            }}>
                              {safePercentage.toFixed(1)}%
                            </span>
                              );
                            })()}
                          </td>
                          <td style={{ padding: '1rem', textAlign: 'center' }}>
                            {editingMark && editingMark._id === mark._id ? (
                              <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center' }}>
                                <button
                                  onClick={handleUpdateMark}
                                  disabled={updatingMark}
                                  style={{
                                    padding: '0.5rem 1rem',
                                    backgroundColor: updatingMark ? '#d1d5db' : '#10b981',
                                    color: 'white',
                                    border: 'none',
                                    borderRadius: '4px',
                                    cursor: updatingMark ? 'not-allowed' : 'pointer',
                                    fontSize: '0.8rem',
                                    fontWeight: '500'
                                  }}
                                >
                                  {updatingMark ? 'Saving...' : 'Save'}
                                </button>
                                <button
                                  onClick={cancelEditingMark}
                                  disabled={updatingMark}
                                  style={{
                                    padding: '0.5rem 1rem',
                                    backgroundColor: '#e5e7eb',
                                    color: '#1f2937',
                                    border: 'none',
                                    borderRadius: '4px',
                                    cursor: updatingMark ? 'not-allowed' : 'pointer',
                                    fontSize: '0.8rem',
                                    fontWeight: '500'
                                  }}
                                >
                                  Cancel
                                </button>
                              </div>
                            ) : (
                              <button
                                onClick={() => startEditingMark(mark)}
                                style={{
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  gap: '0.5rem',
                                  padding: '0.5rem 1rem',
                                  backgroundColor: '#dbeafe',
                                  color: '#0284c7',
                                  border: 'none',
                                  borderRadius: '4px',
                                  cursor: 'pointer',
                                  fontSize: '0.8rem',
                                  fontWeight: '500',
                                  margin: '0 auto'
                                }}
                              >
                                <Edit3 size={14} />
                                Edit
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '2rem' }}>
                <button
                  onClick={closeMarksModal}
                  style={{
                    padding: '0.75rem 1.5rem',
                    backgroundColor: '#667eea',
                    color: 'white',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    fontSize: '0.9rem',
                    fontWeight: '500'
                  }}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default ManageStudents;
