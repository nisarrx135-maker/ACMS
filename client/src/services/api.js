import axios from 'axios';

const API_URL =
  import.meta.env.VITE_API_URL ||
  import.meta.env.VITE_API_BASE_URL ||
  (import.meta.env.PROD ? '/api' : 'http://localhost:5000/api');

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Add token to requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Auth APIs
export const authAPI = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (userData) => api.post('/auth/register', userData),
  getMe: () => api.get('/auth/me'),
  updateMe: (data) => api.put('/auth/me', data),
  updatePassword: (passwords) => api.put('/auth/updatepassword', passwords)
};

// Department APIs
export const departmentAPI = {
  getAll: () => api.get('/departments'),
  getOne: (id) => api.get(`/departments/${id}`),
  create: (data) => api.post('/departments', data),
  update: (id, data) => api.put(`/departments/${id}`, data),
  delete: (id) => api.delete(`/departments/${id}`)
};

// Course APIs
export const courseAPI = {
  getAll: (params) => api.get('/courses', { params }),
  getOne: (id) => api.get(`/courses/${id}`),
  getMyCourses: () => api.get('/courses/my'),
  getByFaculty: (facultyId) => api.get(`/courses/faculty/${facultyId}`),
  create: (data) => api.post('/courses', data),
  update: (id, data) => api.put(`/courses/${id}`, data),
  delete: (id) => api.delete(`/courses/${id}`)
};

// User APIs
export const userAPI = {
  getAll: (params) => api.get('/users', { params }),
  getOne: (id) => api.get(`/users/${id}`),
  create: (data) => api.post('/users', data),
  getStudents: (params) => api.get('/users/students', { params }),
  getFacultyByDepartment: (deptId) => api.get(`/users/faculty/department/${deptId}`),
  update: (id, data) => api.put(`/users/${id}`, data),
  delete: (id) => api.delete(`/users/${id}`)
};

// Attendance APIs
export const attendanceAPI = {
  create: (data) => api.post('/attendance', data),
  upload: (data) => api.post('/attendance', data),
  getAll: (params) => api.get('/attendance', { params }),
  getMyAttendance: () => api.get('/attendance/my'),
  getStudent: (studentId, params) => api.get(`/attendance/student/${studentId}`, { params }),
  update: (id, data) => api.put(`/attendance/${id}`, data),
  delete: (id) => api.delete(`/attendance/${id}`)
};

// Marks APIs
export const marksAPI = {
  create: (data) => api.post('/marks', data),
  createBulk: (data) => api.post('/marks', data),
  submit: (data) => api.post('/marks', data),
  getAll: (params) => api.get('/marks', { params }),
  getMyMarks: () => api.get('/marks/my'),
  getStudent: (studentId, params) => api.get(`/marks/student/${studentId}`, { params }),
  update: (id, data) => api.put(`/marks/${id}`, data),
  delete: (id) => api.delete(`/marks/${id}`)
};

// Syllabus APIs
export const syllabusAPI = {
  update: (data) => api.post('/syllabus', data),
  getAll: (params) => api.get('/syllabus', { params }),
  getLatest: (courses) => api.get('/syllabus/latest', { params: { courses } }),
  delete: (id) => api.delete(`/syllabus/${id}`)
};

// Syllabus Progress APIs
export const syllabusProgressAPI = {
  create: (data) => api.post('/syllabus', data),
  getAll: (params) => api.get('/syllabus', { params }),
  getLatest: (courses) => api.get('/syllabus/latest', { params: { courses } }),
  delete: (id) => api.delete(`/syllabus/${id}`)
};

// Report APIs
export const reportAPI = {
  submit: (data) => api.post('/reports', data),
  getAll: (params) => api.get('/reports', { params }),
  getOne: (id) => api.get(`/reports/${id}`),
  update: (id, data) => api.put(`/reports/${id}`, data),
  updateStatus: (id, status) => api.put(`/reports/${id}/status`, { status }),
  delete: (id) => api.delete(`/reports/${id}`)
};

// Complaint APIs
export const complaintAPI = {
  create: (data) => api.post('/complaints', data),
  getAll: (params) => api.get('/complaints', { params }),
  getMyComplaints: () => api.get('/complaints/my'),
  getRandomComplaints: (limit) => api.get('/complaints/random', { params: { limit } }),
  getOne: (id) => api.get(`/complaints/${id}`),
  update: (id, data) => api.put(`/complaints/${id}`, data),
  delete: (id) => api.delete(`/complaints/${id}`)
};

// Compliance Rule APIs
export const complianceRuleAPI = {
  create: (data) => api.post('/compliance/rules', data),
  getAll: (params) => api.get('/compliance/rules', { params }),
  getOne: (id) => api.get(`/compliance/rules/${id}`),
  update: (id, data) => api.put(`/compliance/rules/${id}`, data),
  delete: (id) => api.delete(`/compliance/rules/${id}`)
};

// Compliance APIs
export const complianceAPI = {
  createRule: (data) => api.post('/compliance/rules', data),
  getRules: (params) => api.get('/compliance/rules', { params }),
  updateRule: (id, data) => api.put(`/compliance/rules/${id}`, data),
  deleteRule: (id) => api.delete(`/compliance/rules/${id}`),
  runCheck: (data) => api.post('/compliance/check', data),
  getStatus: (params) => api.get('/compliance/status', { params }),
  getDepartmentCompliance: (deptId) => api.get(`/compliance/department/${deptId}`),
  getStatistics: () => api.get('/compliance/statistics')
};

// Notification APIs
export const notificationAPI = {
  getAll: (params) => api.get('/notifications', { params }),
  markAsRead: (id) => api.put(`/notifications/${id}/read`),
  markAllAsRead: () => api.put('/notifications/read-all'),
  delete: (id) => api.delete(`/notifications/${id}`),
  sendReminder: (data) => api.post('/notifications/reminder', data)
};

export default api;
