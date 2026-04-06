import { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import { useAuth } from '../../context/AuthContext';
import { courseAPI, syllabusProgressAPI } from '../../services/api';
import { BookOpen, Save } from 'lucide-react';
import '../../styles/Faculty.css';

const UpdateSyllabus = () => {
  const { user } = useAuth();
  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState('');
  const [history, setHistory] = useState([]);
  const [weekNumber, setWeekNumber] = useState(1);
  const [remarks, setRemarks] = useState('');
  const [syllabusData, setSyllabusData] = useState([]);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user?._id) {
      fetchCourses();
    }
  }, [user]);

  useEffect(() => {
    if (selectedCourse) {
      fetchSyllabusHistory();
    } else {
      setSyllabusData([]);
      setHistory([]);
      setWeekNumber(1);
      setRemarks('');
    }
  }, [selectedCourse]);

  useEffect(() => {
    if (selectedCourse) {
      hydrateWeekData();
    }
  }, [weekNumber, history, selectedCourse]);

  const fetchCourses = async () => {
    try {
      const response = await courseAPI.getByFaculty(user._id);
      setCourses(response.data);
    } catch (error) {
      console.error('Error fetching courses:', error);
    } finally {
      setLoading(false);
    }
  };

  const getDefaultTopics = () => ([
    { name: 'Unit 1 Overview', isCompleted: false, completedDate: null },
    { name: 'Unit 2 Overview', isCompleted: false, completedDate: null },
    { name: 'Unit 3 Overview', isCompleted: false, completedDate: null },
    { name: 'Unit 4 Overview', isCompleted: false, completedDate: null },
    { name: 'Unit 5 Overview', isCompleted: false, completedDate: null }
  ]);

  const fetchSyllabusHistory = async () => {
    try {
      const response = await syllabusProgressAPI.getAll({
        course: selectedCourse,
        faculty: user._id
      });
      const records = response.data || [];

      setHistory(records);

      if (records.length > 0) {
        const highestWeek = Math.max(...records.map((entry) => Number(entry.weekNumber) || 0));
        setWeekNumber(highestWeek + 1);
        setSyllabusData(getDefaultTopics());
        setRemarks('');
      } else {
        setWeekNumber(1);
        setSyllabusData(getDefaultTopics());
        setRemarks('');
      }
    } catch (error) {
      console.error('Error fetching syllabus history:', error);
      setHistory([]);
      setWeekNumber(1);
      setSyllabusData(getDefaultTopics());
      setRemarks('');
    }
  };

  const hydrateWeekData = () => {
    const selectedCourseData = courses.find((course) => course._id === selectedCourse);
    if (!selectedCourseData) return;

    const existingWeek = history.find((entry) => entry.weekNumber === Number(weekNumber));

    if (existingWeek) {
      setSyllabusData(
        (existingWeek.topics || []).map((topic) => ({
          name: topic.name || '',
          isCompleted: !!topic.isCompleted,
          completedDate: topic.completedDate || null
        }))
      );
      setRemarks(existingWeek.remarks || '');
    } else {
      setSyllabusData(getDefaultTopics());
      setRemarks('');
    }
  };

  const handleTopicChange = (index, field, value) => {
    const newData = [...syllabusData];
    newData[index][field] = value;
    setSyllabusData(newData);
  };

  const handleAddTopic = () => {
    setSyllabusData([
      ...syllabusData,
      { name: '', isCompleted: false, completedDate: null }
    ]);
  };

  const handleRemoveTopic = (index) => {
    const newData = syllabusData.filter((_, i) => i !== index);
    setSyllabusData(newData);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    setSubmitting(true);

    try {
      const selectedCourseData = courses.find((course) => course._id === selectedCourse);
      if (!selectedCourseData) {
        setMessage('Please select a course.');
        setSubmitting(false);
        return;
      }

      const cleanedTopics = syllabusData
        .filter((topic) => topic.name && topic.name.trim())
        .map((topic) => ({
          name: topic.name.trim(),
          isCompleted: !!topic.isCompleted,
          completedDate: topic.isCompleted
            ? (topic.completedDate || new Date().toISOString())
            : null
        }));

      const totalTopics = cleanedTopics.length;
      const completedTopics = cleanedTopics.filter((topic) => topic.isCompleted).length;
      const completionPercentage = totalTopics > 0
        ? Number(((completedTopics / totalTopics) * 100).toFixed(2))
        : 0;

      await syllabusProgressAPI.create({
        course: selectedCourse,
        completionPercentage,
        topics: cleanedTopics,
        weekNumber: Number(weekNumber),
        academicYear: selectedCourseData.academicYear,
        semester: selectedCourseData.semester,
        remarks
      });

      setMessage('Syllabus progress saved successfully.');
      fetchSyllabusHistory();
    } catch (error) {
      setMessage(error.response?.data?.message || 'Error updating syllabus');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <Layout><div className="loading">Loading...</div></Layout>;
  }

  const totalTopics = syllabusData.filter((topic) => topic.name && topic.name.trim()).length;
  const completedTopics = syllabusData.filter((topic) => topic.isCompleted && topic.name && topic.name.trim()).length;
  const inProgressTopics = totalTopics - completedTopics;
  const overallProgress = totalTopics > 0 ? (completedTopics / totalTopics) * 100 : 0;
  const isEditingExistingWeek = history.some((entry) => entry.weekNumber === Number(weekNumber));

  return (
    <Layout>
      <div className="faculty-page">
        <div className="page-header">
          <h1>
            <BookOpen size={32} />
            Update Syllabus Progress
          </h1>
        </div>

        <div className="form-card">
          <form onSubmit={handleSubmit}>
            {message && <div className="info-message">{message}</div>}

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

            {selectedCourse && (
              <>
                <p className="helper-text">
                  {isEditingExistingWeek
                    ? 'This week already exists. Saving will update that week.'
                    : 'New week selected. Saving will create a new weekly update.'}
                </p>

                <div className="form-row">
                  <div className="form-group">
                    <label>Week Number *</label>
                    <input
                      type="number"
                      value={weekNumber}
                      onChange={(e) => setWeekNumber(e.target.value)}
                      min="1"
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Remarks</label>
                    <input
                      type="text"
                      value={remarks}
                      onChange={(e) => setRemarks(e.target.value)}
                      placeholder="Optional notes for this week"
                    />
                  </div>
                </div>

                <div className="attendance-summary">
                  <div className="summary-card present">
                    <h3>{completedTopics}</h3>
                    <p>Completed</p>
                  </div>
                  <div className="summary-card absent">
                    <h3>{inProgressTopics}</h3>
                    <p>In Progress</p>
                  </div>
                  <div className="summary-card total">
                    <h3>{totalTopics}</h3>
                    <p>Total Topics</p>
                  </div>
                  <div className="summary-card">
                    <h3>{overallProgress.toFixed(0)}%</h3>
                    <p>Overall Progress</p>
                  </div>
                </div>

                <div className="progress-section">
                  <div className="section-header">
                    <h3>Syllabus Topics</h3>
                    <button 
                      type="button" 
                      onClick={handleAddTopic}
                      className="btn btn-secondary"
                    >
                      + Add Topic
                    </button>
                  </div>

                  {syllabusData.map((topic, index) => (
                    <div key={index} className="progress-item">
                      <div className="topic-form">
                        <div className="form-row">
                          <input
                            type="text"
                            value={topic.name}
                            onChange={(e) => handleTopicChange(index, 'name', e.target.value)}
                            placeholder="Topic name"
                            required
                          />
                          <select
                            value={topic.isCompleted ? 'completed' : 'pending'}
                            onChange={(e) => {
                              const isCompleted = e.target.value === 'completed';
                              handleTopicChange(index, 'isCompleted', isCompleted);
                              handleTopicChange(
                                index,
                                'completedDate',
                                isCompleted ? new Date().toISOString() : null
                              );
                            }}
                            required
                          >
                            <option value="pending">Pending</option>
                            <option value="completed">Completed</option>
                          </select>
                          <button
                            type="button"
                            onClick={() => handleRemoveTopic(index)}
                            className="btn btn-secondary"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {history.length > 0 && (
                  <div className="history-section">
                    <h3>Recent Weekly Updates</h3>
                    <div className="history-list">
                      {history.slice(0, 5).map((entry) => (
                        <button
                          key={entry._id}
                          type="button"
                          className="history-item"
                          onClick={() => setWeekNumber(entry.weekNumber)}
                        >
                          <span>Week {entry.weekNumber}</span>
                          <strong>{entry.completionPercentage}%</strong>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <button 
                  type="submit" 
                  className="btn btn-primary btn-submit"
                  disabled={submitting}
                >
                  <Save size={20} />
                  {submitting ? 'Saving...' : 'Save Progress'}
                </button>
              </>
            )}
          </form>
        </div>
      </div>
    </Layout>
  );
};

export default UpdateSyllabus;
