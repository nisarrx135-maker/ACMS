import SyllabusProgress from '../models/SyllabusProgress.js';

// @desc    Update syllabus progress
// @route   POST /api/syllabus
// @access  Private/Faculty
export const updateSyllabusProgress = async (req, res) => {
  try {
    const { course, completionPercentage, topics, weekNumber, academicYear, semester, remarks } = req.body;

    // Check if progress already exists for this week
    const existingProgress = await SyllabusProgress.findOne({ 
      course, 
      faculty: req.user._id,
      weekNumber, 
      academicYear,
      semester
    });

    if (existingProgress) {
      // Update existing progress
      const updated = await SyllabusProgress.findByIdAndUpdate(
        existingProgress._id,
        {
          completionPercentage,
          topics,
          remarks,
          updatedAt: Date.now()
        },
        { new: true, runValidators: true }
      )
        .populate('course', 'name code')
        .populate('faculty', 'name email');

      return res.json(updated);
    }

    // Create new progress
    const progress = await SyllabusProgress.create({
      course,
      faculty: req.user._id,
      completionPercentage,
      topics,
      weekNumber,
      academicYear,
      semester,
      remarks
    });

    const populatedProgress = await SyllabusProgress.findById(progress._id)
      .populate('course', 'name code')
      .populate('faculty', 'name email');

    res.status(201).json(populatedProgress);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get syllabus progress
// @route   GET /api/syllabus
// @access  Private
export const getSyllabusProgress = async (req, res) => {
  try {
    const { course, faculty, academicYear, semester } = req.query;
    let query = {};

    if (course) query.course = course;
    if (faculty) query.faculty = faculty;
    if (academicYear) query.academicYear = academicYear;
    if (semester) query.semester = semester;

    const progress = await SyllabusProgress.find(query)
      .populate('course', 'name code')
      .populate('faculty', 'name email')
      .sort({ weekNumber: -1 });

    res.json(progress);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get latest syllabus progress for courses
// @route   GET /api/syllabus/latest
// @access  Private
export const getLatestSyllabusProgress = async (req, res) => {
  try {
    const { courses } = req.query;
    
    if (!courses) {
      return res.status(400).json({ message: 'Courses parameter is required' });
    }

    const courseIds = courses.split(',');
    
    const latestProgress = await Promise.all(
      courseIds.map(async (courseId) => {
        const progress = await SyllabusProgress.findOne({ course: courseId })
          .sort({ weekNumber: -1 })
          .populate('course', 'name code')
          .populate('faculty', 'name email');
        
        return progress;
      })
    );

    res.json(latestProgress.filter(p => p !== null));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete syllabus progress
// @route   DELETE /api/syllabus/:id
// @access  Private/Faculty/Admin
export const deleteSyllabusProgress = async (req, res) => {
  try {
    const progress = await SyllabusProgress.findById(req.params.id);

    if (!progress) {
      return res.status(404).json({ message: 'Syllabus progress not found' });
    }

    // Check authorization
    if (progress.faculty.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to delete this progress' });
    }

    await progress.deleteOne();
    res.json({ message: 'Syllabus progress removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
