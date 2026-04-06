import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import Layout from '../../components/Layout';
import { useAuth } from '../../context/AuthContext';
import { courseAPI, marksAPI, userAPI } from '../../services/api';
import { FileText, Upload } from 'lucide-react';
import '../../styles/Faculty.css';

const SubmitMarks = () => {
  const { user } = useAuth();
  const facultyId = user?._id || user?.id;
  const [searchParams] = useSearchParams();
  const [courses, setCourses] = useState([]);
  const [students, setStudents] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState('');
  const [examType, setExamType] = useState('internal1');
  const [maxMarks, setMaxMarks] = useState(100);
  const [deadline, setDeadline] = useState(new Date().toISOString().split('T')[0]);
  const [existingRecordId, setExistingRecordId] = useState('');
  const [message, setMessage] = useState('');
  const [rosterMessage, setRosterMessage] = useState('');
  const [marks, setMarks] = useState({});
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
      fetchExistingMarks();
    } else {
      setStudents([]);
      setMarks({});
      setExistingRecordId('');
      setRosterMessage('');
    }
  }, [selectedCourse, examType, courses]);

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
        setMarks({});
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

        const initialMarks = {};
        assignedStudents.forEach((student) => {
          initialMarks[student._id] = '';
        });
        setMarks(initialMarks);
        return;
      }

      const departmentId = selectedCourseData.department?._id || selectedCourseData.department;
      if (!departmentId) {
        setStudents([]);
        setMarks({});
        setRosterMessage('');
        return;
      }

      const fallbackResponse = await userAPI.getStudents({ department: departmentId });
      const fallbackStudents = (fallbackResponse.data || [])
        .filter((student) => student?._id)
        .sort((a, b) => getStudentDisplayName(a).localeCompare(getStudentDisplayName(b)));

      setStudents(fallbackStudents);

      const initialMarks = {};
      fallbackStudents.forEach((student) => {
        initialMarks[student._id] = '';
      });
      setMarks(initialMarks);

      if (fallbackStudents.length > 0) {
        setRosterMessage('No course roster is assigned yet. Showing department students as a fallback for this class.');
      } else {
        setRosterMessage('');
      }
    } catch (error) {
      console.error('Error fetching students:', error);
      setMessage(error.response?.data?.message || 'Failed to load students. Please try again.');
      setStudents([]);
      setMarks({});
      setRosterMessage('');
    }
  };

  const fetchExistingMarks = async () => {
    try {
      const course = courses.find(c => c._id === selectedCourse);
      if (!course) return;

      const response = await marksAPI.getAll({
        course: selectedCourse,
        faculty: facultyId,
        examType,
        semester: course.semester,
        academicYear: course.academicYear
      });

      const existingRecord = response.data?.[0];
      if (!existingRecord) {
        setExistingRecordId('');
        return;
      }

      setExistingRecordId(existingRecord._id);
      setMaxMarks(existingRecord.maxMarks);
      if (existingRecord.deadline) {
        setDeadline(new Date(existingRecord.deadline).toISOString().split('T')[0]);
      }

      const existingMarksMap = {};
      existingRecord.students.forEach((entry) => {
        const studentId = entry.student?._id || entry.student;
        existingMarksMap[studentId] = String(entry.marksObtained);
      });

      setMarks((prev) => {
        const merged = {};
        Object.keys(prev).forEach((studentId) => {
          merged[studentId] = existingMarksMap[studentId] ?? '';
        });
        return Object.keys(merged).length > 0 ? merged : prev;
      });
    } catch (error) {
      console.error('Error fetching existing marks:', error);
      setExistingRecordId('');
    }
  };

  const handleMarksChange = (studentId, value) => {
    const numValue = parseFloat(value);
    if (value === '' || (numValue >= 0 && numValue <= maxMarks)) {
      setMarks(prev => ({
        ...prev,
        [studentId]: value
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    
    // Validate all marks are entered
    const hasEmptyMarks = Object.values(marks).some(m => m === '');
    if (hasEmptyMarks) {
      setMessage('Please enter marks for all students.');
      return;
    }

    const selectedCourseData = courses.find(c => c._id === selectedCourse);
    if (!selectedCourseData) {
      setMessage('Please select a course.');
      return;
    }

    setSubmitting(true);

    try {
      const studentsPayload = students.map((student) => ({
        student: student._id,
        marksObtained: Number(marks[student._id])
      }));

      const payload = {
        course: selectedCourse,
        examType,
        semester: selectedCourseData.semester,
        academicYear: selectedCourseData.academicYear,
        maxMarks: Number(maxMarks),
        deadline,
        students: studentsPayload
      };

      if (existingRecordId) {
        await marksAPI.update(existingRecordId, payload);
        setMessage('Marks updated successfully.');
      } else {
        await marksAPI.create(payload);
        setMessage('Marks submitted successfully.');
      }

      fetchExistingMarks();
    } catch (error) {
      setMessage(error.response?.data?.message || 'Error submitting marks');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <Layout><div className="loading">Loading...</div></Layout>;
  }

  const enteredCount = Object.values(marks).filter(m => m !== '').length;

  return (
    <Layout>
      <div className="faculty-page">
        <div className="page-header">
          <h1>
            <FileText size={32} />
            Submit Marks
          </h1>
        </div>

        <div className="form-card">
          <form onSubmit={handleSubmit}>
            {message && <div className="info-message">{message}</div>}
            {rosterMessage && <div className="roster-message">{rosterMessage}</div>}

            <div className="form-row">
              <div className="form-group">
                <label>Course *</label>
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
                <label>Exam Type *</label>
                <select
                  value={examType}
                  onChange={(e) => setExamType(e.target.value)}
                  required
                >
                  <option value="internal1">Internal 1</option>
                  <option value="internal2">Internal 2</option>
                  <option value="internal3">Internal 3</option>
                  <option value="assignment">Assignment</option>
                  <option value="quiz">Quiz</option>
                </select>
              </div>

              <div className="form-group">
                <label>Maximum Marks *</label>
                <input
                  type="number"
                  value={maxMarks}
                  onChange={(e) => setMaxMarks(e.target.value)}
                  required
                  min="1"
                  placeholder="100"
                />
              </div>

              <div className="form-group">
                <label>Deadline *</label>
                <input
                  type="date"
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                  required
                />
              </div>
            </div>

            {selectedCourse && students.length > 0 && (
              <>
                <p className="helper-text">
                  {existingRecordId
                    ? 'Existing submission found for this exam. Submitting will update it.'
                    : 'No submission found for this exam. Submitting will create a new one.'}
                </p>

                <div className="attendance-summary">
                  <div className="summary-card present">
                    <h3>{enteredCount}</h3>
                    <p>Entered</p>
                  </div>
                  <div className="summary-card total">
                    <h3>{students.length}</h3>
                    <p>Total Students</p>
                  </div>
                </div>

                <div className="marks-grid">
                  <h3>Enter Marks (out of {maxMarks})</h3>
                  {students.map(student => (
                    <div key={student._id} className="marks-item">
                      <div className="student-info">
                        <strong>{getStudentDisplayName(student)}</strong>
                        <span>{student.studentId || 'ID not available'}</span>
                      </div>
                      <input
                        type="number"
                        value={marks[student._id]}
                        onChange={(e) => handleMarksChange(student._id, e.target.value)}
                        placeholder="0"
                        min="0"
                        max={maxMarks}
                        step="0.5"
                        required
                      />
                      <span className="percentage">
                        {marks[student._id] 
                          ? `${((marks[student._id] / maxMarks) * 100).toFixed(1)}%`
                          : '-'}
                      </span>
                    </div>
                  ))}
                </div>

                <button 
                  type="submit" 
                  className="btn btn-primary btn-submit"
                  disabled={submitting}
                >
                  <Upload size={20} />
                  {submitting
                    ? 'Saving...'
                    : existingRecordId
                      ? 'Update Marks'
                      : 'Submit Marks'}
                </button>
              </>
            )}

            {selectedCourse && students.length === 0 && (
              <p className="empty-state">No students are assigned to this course yet. Assign students to the selected course from Manage Users, then submit marks.</p>
            )}
          </form>
        </div>
      </div>
    </Layout>
  );
};

export default SubmitMarks;
