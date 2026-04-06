import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import Layout from '../../components/Layout';
import { useAuth } from '../../context/AuthContext';
import { courseAPI, attendanceAPI, userAPI } from '../../services/api';
import { Upload, Calendar, Users } from 'lucide-react';
import '../../styles/Faculty.css';

const UploadAttendance = () => {
  const { user } = useAuth();
  const facultyId = user?._id || user?.id;
  const [searchParams] = useSearchParams();
  const [courses, setCourses] = useState([]);
  const [students, setStudents] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [classType, setClassType] = useState('lecture');
  const [existingRecords, setExistingRecords] = useState([]);
  const [editingRecordId, setEditingRecordId] = useState('');
  const [attendance, setAttendance] = useState({});
  const [message, setMessage] = useState('');
  const [rosterMessage, setRosterMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (facultyId) {
      fetchCourses();
    }
  }, [facultyId]);

  useEffect(() => {
    if (selectedCourse) {
      fetchStudents();
      fetchAttendanceHistory();
    } else {
      setStudents([]);
      setExistingRecords([]);
      setEditingRecordId('');
      setAttendance({});
      setRosterMessage('');
    }
  }, [selectedCourse, courses]);

  useEffect(() => {
    if (selectedCourse && students.length > 0) {
      prefillAttendance();
    }
  }, [selectedCourse, date, students, existingRecords]);

  useEffect(() => {
    const requestedCourseId = searchParams.get('course');
    if (!requestedCourseId || selectedCourse || courses.length === 0) {
      return;
    }

    const hasRequestedCourse = courses.some((course) => course._id === requestedCourseId);
    if (hasRequestedCourse) {
      setSelectedCourse(requestedCourseId);
    }
  }, [searchParams, courses, selectedCourse]);

  const toDateOnly = (input) => new Date(input).toISOString().split('T')[0];

  const getStudentDisplayName = (student) => {
    return student?.name || student?.fullName || student?.username || `Student ${student?.studentId || ''}`.trim() || 'Unknown Student';
  };

  const fetchCourses = async () => {
    try {
      const response = await courseAPI.getByFaculty(facultyId);
      setCourses(response.data);
    } catch (error) {
      console.error('Error fetching courses:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchStudents = async () => {
    try {
      const selectedCourseData = courses.find((course) => course._id === selectedCourse);
      if (!selectedCourseData) {
        setStudents([]);
        setRosterMessage('');
        return;
      }

      const assignedResponse = await userAPI.getStudents({ course: selectedCourse });
      const assignedStudents = (assignedResponse.data || [])
        .filter((student) => student?._id)
        .sort((a, b) => getStudentDisplayName(a).localeCompare(getStudentDisplayName(b)));

      if (assignedStudents.length > 0) {
        setStudents(assignedStudents);
        setRosterMessage('Showing students explicitly assigned to this course.');
        return;
      }

      const departmentId = selectedCourseData.department?._id || selectedCourseData.department;
      if (!departmentId) {
        setStudents([]);
        setRosterMessage('');
        return;
      }

      const fallbackResponse = await userAPI.getStudents({ department: departmentId });
      const fallbackStudents = (fallbackResponse.data || [])
        .filter((student) => student?._id)
        .sort((a, b) => getStudentDisplayName(a).localeCompare(getStudentDisplayName(b)));
      setStudents(fallbackStudents);

      if (fallbackStudents.length > 0) {
        setRosterMessage('No course roster is assigned yet. Showing department students as a fallback for this class.');
      } else {
        setRosterMessage('');
      }
    } catch (error) {
      console.error('Error fetching students:', error);
      setMessage(error.response?.data?.message || 'Failed to load students. Please try again.');
      setStudents([]);
      setRosterMessage('');
    }
  };

  const fetchAttendanceHistory = async () => {
    try {
      const response = await attendanceAPI.getAll({
        course: selectedCourse,
        faculty: facultyId
      });
      setExistingRecords(response.data || []);
    } catch (error) {
      console.error('Error fetching attendance history:', error);
      setExistingRecords([]);
    }
  };

  const prefillAttendance = () => {
    const selectedDateRecord = existingRecords.find(
      (record) => toDateOnly(record.date) === date
    );

    if (selectedDateRecord) {
      setEditingRecordId(selectedDateRecord._id);
      setClassType(selectedDateRecord.classType || 'lecture');

      const recordMap = {};
      selectedDateRecord.students.forEach((entry) => {
        const studentId = entry.student?._id || entry.student;
        recordMap[studentId] = entry.status;
      });

      const hydrated = {};
      students.forEach((student) => {
        hydrated[student._id] = recordMap[student._id] || 'present';
      });
      setAttendance(hydrated);
    } else {
      setEditingRecordId('');
      const defaults = {};
      students.forEach((student) => {
        defaults[student._id] = 'present';
      });
      setAttendance(defaults);
      setClassType('lecture');
    }
  };

  const handleToggleAttendance = (studentId) => {
    const cycle = {
      present: 'late',
      late: 'absent',
      absent: 'present'
    };

    setAttendance(prev => ({
      ...prev,
      [studentId]: cycle[prev[studentId]] || 'present'
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    setSubmitting(true);

    try {
      const studentsPayload = Object.entries(attendance).map(([studentId, status]) => ({
        student: studentId,
        status
      }));

      const payload = {
        course: selectedCourse,
        date,
        classType,
        students: studentsPayload
      };

      if (editingRecordId) {
        await attendanceAPI.update(editingRecordId, payload);
        setMessage('Attendance updated successfully.');
      } else {
        await attendanceAPI.create(payload);
        setMessage('Attendance uploaded successfully.');
      }

      await fetchAttendanceHistory();
    } catch (error) {
      setMessage(error.response?.data?.message || 'Error uploading attendance');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <Layout><div className="loading">Loading...</div></Layout>;
  }

  const presentCount = Object.values(attendance).filter(s => s === 'present').length;
  const lateCount = Object.values(attendance).filter(s => s === 'late').length;
  const absentCount = Object.values(attendance).filter(s => s === 'absent').length;

  return (
    <Layout>
      <div className="faculty-page">
        <div className="page-header">
          <h1>
            <Upload size={32} />
            Upload Attendance
          </h1>
        </div>

        <div className="form-card">
          <form onSubmit={handleSubmit}>
            {message && <div className="info-message">{message}</div>}
            {rosterMessage && <div className="roster-message">{rosterMessage}</div>}

            <div className="form-row">
              <div className="form-group">
                <label>
                  <Calendar size={18} />
                  Date *
                </label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  required
                  max={new Date().toISOString().split('T')[0]}
                />
              </div>

              <div className="form-group">
                <label>
                  <Users size={18} />
                  Course *
                </label>
                <select
                  value={selectedCourse}
                  onChange={(e) => setSelectedCourse(e.target.value)}
                  required
                >
                  <option value="">Select Course</option>
                  {courses.map(course => (
                    <option key={course._id} value={course._id}>
                      {course.code} - {course.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Class Type *</label>
                <select
                  value={classType}
                  onChange={(e) => setClassType(e.target.value)}
                  required
                >
                  <option value="lecture">Lecture</option>
                  <option value="lab">Lab</option>
                  <option value="tutorial">Tutorial</option>
                </select>
              </div>
            </div>

            {selectedCourse && students.length > 0 && (
              <>
                <p className="helper-text">
                  {editingRecordId
                    ? 'Existing record found for this date. Submitting will update it.'
                    : 'No record exists for this date. Submitting will create a new one.'}
                </p>

                <div className="attendance-summary">
                  <div className="summary-card present">
                    <h3>{presentCount}</h3>
                    <p>Present</p>
                  </div>
                  <div className="summary-card">
                    <h3>{lateCount}</h3>
                    <p>Late</p>
                  </div>
                  <div className="summary-card absent">
                    <h3>{absentCount}</h3>
                    <p>Absent</p>
                  </div>
                  <div className="summary-card total">
                    <h3>{students.length}</h3>
                    <p>Total Students</p>
                  </div>
                </div>

                <div className="students-list">
                  <h3>Mark Attendance</h3>
                  {students.map(student => (
                    <div key={student._id} className="student-item">
                      <div className="student-info">
                        <strong>{getStudentDisplayName(student)}</strong>
                        <span>{student.studentId || 'ID not available'}</span>
                      </div>
                      <button
                        type="button"
                        className={`attendance-btn ${attendance[student._id]}`}
                        onClick={() => handleToggleAttendance(student._id)}
                      >
                        {attendance[student._id] === 'present' && 'Present'}
                        {attendance[student._id] === 'late' && 'Late'}
                        {attendance[student._id] === 'absent' && 'Absent'}
                      </button>
                    </div>
                  ))}
                </div>

                <button 
                  type="submit" 
                  className="btn btn-primary btn-submit"
                  disabled={submitting}
                >
                  {submitting
                    ? 'Saving...'
                    : editingRecordId
                      ? 'Update Attendance'
                      : 'Upload Attendance'}
                </button>
              </>
            )}

            {selectedCourse && students.length === 0 && (
              <p className="empty-state">No students were found for this course or its department. Add students first, or assign them to the course from Manage Users.</p>
            )}
          </form>
        </div>
      </div>
    </Layout>
  );
};

export default UploadAttendance;
