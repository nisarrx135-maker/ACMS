import Course from '../models/Course.js';

const getDuplicateCourseFieldLabel = (fieldName) => {
  if (fieldName === 'code' || fieldName === 'courseCode') {
    return 'course code';
  }

  return fieldName;
};

// @desc    Get all courses
// @route   GET /api/courses
// @access  Private
export const getCourses = async (req, res) => {
  try {
    const { department, semester, academicYear } = req.query;
    let query = {};

    if (department) query.department = department;
    if (semester) query.semester = semester;
    if (academicYear) query.academicYear = academicYear;

    const courses = await Course.find(query)
      .populate('department', 'name code')
      .populate('faculty', 'name email employeeId');

    res.json(courses);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get single course
// @route   GET /api/courses/:id
// @access  Private
export const getCourse = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id)
      .populate('department', 'name code')
      .populate('faculty', 'name email employeeId');

    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    res.json(course);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create course
// @route   POST /api/courses
// @access  Private/Admin
export const createCourse = async (req, res) => {
  try {
    let { name, code, department, semester, credits, faculty, academicYear } = req.body;

    // Validate required fields
    if (!name || !name.toString().trim()) {
      return res.status(400).json({ message: 'Course name is required and cannot be empty' });
    }
    if (!code || !code.toString().trim()) {
      return res.status(400).json({ message: 'Course code is required and cannot be empty' });
    }
    if (!department) {
      return res.status(400).json({ message: 'Department is required' });
    }
    if (!semester) {
      return res.status(400).json({ message: 'Semester is required' });
    }
    if (!credits) {
      return res.status(400).json({ message: 'Credits is required' });
    }

    // Normalize code: trim and uppercase
    code = code.toString().trim().toUpperCase();

    // Check if course with this code already exists
    const courseExists = await Course.findOne({ code: code });
    if (courseExists) {
      return res.status(400).json({ 
        message: `Course with code "${code}" already exists. Please use a different course code.` 
      });
    }

    const course = await Course.create({
      name: name.toString().trim(),
      code,
      department,
      semester: parseInt(semester),
      credits: parseFloat(credits),
      faculty: faculty || undefined,
      academicYear: academicYear || '2025-2026'
    });

    const populatedCourse = await Course.findById(course._id)
      .populate('department', 'name code')
      .populate('faculty', 'name email employeeId');

    res.status(201).json(populatedCourse);
  } catch (error) {
    if (error.code === 11000) {
      const field = getDuplicateCourseFieldLabel(Object.keys(error.keyPattern || {})[0]);
      return res.status(400).json({ message: `A course with this ${field} already exists. Please verify the data and try again.` });
    }
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update course
// @route   PUT /api/courses/:id
// @access  Private/Admin
export const updateCourse = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);

    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    // If code is being updated, validate it
    if (req.body.code) {
      const trimmedCode = req.body.code.toString().trim().toUpperCase();
      if (!trimmedCode) {
        return res.status(400).json({ message: 'Course code cannot be empty' });
      }
      
      // Check if another course has this code
      if (trimmedCode !== course.code) {
        const codeExists = await Course.findOne({ code: trimmedCode, _id: { $ne: req.params.id } });
        if (codeExists) {
          return res.status(400).json({ message: 'Course with this code already exists' });
        }
      }
      req.body.code = trimmedCode;
    }

    const updatedCourse = await Course.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    )
      .populate('department', 'name code')
      .populate('faculty', 'name email employeeId');

    res.json(updatedCourse);
  } catch (error) {
    if (error.code === 11000) {
      const field = getDuplicateCourseFieldLabel(Object.keys(error.keyPattern || {})[0]);
      return res.status(400).json({ message: `A course with this ${field} already exists` });
    }
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete course
// @route   DELETE /api/courses/:id
// @access  Private/Admin
export const deleteCourse = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);

    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    await course.deleteOne();
    res.json({ message: 'Course removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get courses by faculty
// @route   GET /api/courses/faculty/:facultyId
// @access  Private
export const getCoursesByFaculty = async (req, res) => {
  try {
    const courses = await Course.find({ faculty: req.params.facultyId })
      .populate('department', 'name code');

    res.json(courses);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
