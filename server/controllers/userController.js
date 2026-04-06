import User from '../models/User.js';
import Course from '../models/Course.js';

const normalizeCourseIds = (courseIds) => {
  if (courseIds === undefined) {
    return undefined;
  }

  const values = Array.isArray(courseIds) ? courseIds : [courseIds];

  return [...new Set(values.map((value) => value?.toString().trim()).filter(Boolean))];
};

const normalizeUserPayload = (body) => {
  const payload = { ...body };

  Object.keys(payload).forEach((key) => {
    if (payload[key] === '') {
      delete payload[key];
    }
  });

  if (payload.email) payload.email = payload.email.toLowerCase().trim();
  if (payload.name) payload.name = payload.name.trim();
  if (payload.employeeId) payload.employeeId = payload.employeeId.trim();
  if (payload.studentId) payload.studentId = payload.studentId.trim();
  if (payload.semester !== undefined) payload.semester = Number(payload.semester);
  if (payload.enrolledCourses !== undefined) payload.enrolledCourses = normalizeCourseIds(payload.enrolledCourses);

  if (payload.role !== 'student') {
    delete payload.studentId;
    delete payload.semester;
    delete payload.enrolledCourses;
  } else {
    delete payload.employeeId;
  }

  return payload;
};

// @desc    Create user
// @route   POST /api/users
// @access  Private/Admin
export const createUser = async (req, res) => {
  try {
    const payload = normalizeUserPayload(req.body);

    const userExists = await User.findOne({ email: payload.email });
    if (userExists) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const user = await User.create(payload);
    const createdUser = await User.findById(user._id)
      .select('-password')
      .populate('department', 'name code')
      .populate('enrolledCourses', 'name code semester academicYear');

    res.status(201).json(createdUser);
  } catch (error) {
    if (error.name === 'ValidationError' || error.name === 'CastError') {
      return res.status(400).json({ message: error.message });
    }

    if (error.code === 11000) {
      const duplicateField = Object.keys(error.keyPattern || {})[0];
      if (duplicateField) {
        return res.status(400).json({ message: `${duplicateField} already exists` });
      }
      return res.status(400).json({ message: 'Duplicate value found' });
    }

    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all users
// @route   GET /api/users
// @access  Private/Admin
export const getUsers = async (req, res) => {
  try {
    const { role, department } = req.query;
    let query = {};

    if (role) query.role = role;
    if (department) query.department = department;

    const users = await User.find(query)
      .select('-password')
      .populate('department', 'name code')
      .populate('enrolledCourses', 'name code semester academicYear');

    res.json(users);
  } catch (error) {
    if (error.name === 'ValidationError' || error.name === 'CastError') {
      return res.status(400).json({ message: error.message });
    }

    res.status(500).json({ message: error.message });
  }
};

// @desc    Get single user
// @route   GET /api/users/:id
// @access  Private
export const getUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .select('-password')
      .populate('department', 'name code')
      .populate('enrolledCourses', 'name code semester academicYear');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update user
// @route   PUT /api/users/:id
// @access  Private/Admin
export const updateUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Don't allow password update through this route
    delete req.body.password;

    const payload = normalizeUserPayload(req.body);

    const updatedUser = await User.findByIdAndUpdate(
      req.params.id,
      payload,
      { new: true, runValidators: true }
    )
      .select('-password')
      .populate('department', 'name code')
      .populate('enrolledCourses', 'name code semester academicYear');

    res.json(updatedUser);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete user
// @route   DELETE /api/users/:id
// @access  Private/Admin
export const deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    await user.deleteOne();
    res.json({ message: 'User removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get faculty by department
// @route   GET /api/users/faculty/department/:departmentId
// @access  Private
export const getFacultyByDepartment = async (req, res) => {
  try {
    const faculty = await User.find({ 
      department: req.params.departmentId,
      role: 'faculty',
      isActive: true
    }).select('-password');

    res.json(faculty);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get students by department, semester, or enrolled course
// @route   GET /api/users/students
// @access  Private
export const getStudents = async (req, res) => {
  try {
    const { course, department, semester } = req.query;
    const baseQuery = { role: 'student', isActive: { $ne: false } };
    let query = { ...baseQuery };

    if (course) {
      query.enrolledCourses = course;
    }

    if (department) {
      query.department = department;
    }

    if (semester && !course) {
      query.semester = semester;
    }

    let students = await User.find(query)
      .select('-password')
      .populate('department', 'name code')
      .populate('enrolledCourses', 'name code semester academicYear');

    // If no explicit course enrollment exists, fall back to students from the course's department.
    if (course && students.length === 0 && !department) {
      const selectedCourse = await Course.findById(course).select('department semester');

      if (selectedCourse?.department) {
        const fallbackQuery = {
          ...baseQuery,
          department: selectedCourse.department,
          semester: semester || selectedCourse.semester
        };

        students = await User.find(fallbackQuery)
          .select('-password')
          .populate('department', 'name code')
          .populate('enrolledCourses', 'name code semester academicYear');
      }
    }

    res.json(students);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
