import AcademicReport from '../models/AcademicReport.js';

// @desc    Submit academic report
// @route   POST /api/reports
// @access  Private/Faculty
export const submitReport = async (req, res) => {
  try {
    const { course, reportType, title, content, academicYear, semester, deadline } = req.body;

    const report = await AcademicReport.create({
      faculty: req.user._id,
      course,
      reportType,
      title,
      content,
      academicYear,
      semester,
      deadline
    });

    const populatedReport = await AcademicReport.findById(report._id)
      .populate('course', 'name code')
      .populate('faculty', 'name email');

    res.status(201).json(populatedReport);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get academic reports
// @route   GET /api/reports
// @access  Private
export const getReports = async (req, res) => {
  try {
    const { faculty, course, reportType, academicYear, semester } = req.query;
    let query = {};

    if (faculty) query.faculty = faculty;
    if (course) query.course = course;
    if (reportType) query.reportType = reportType;
    if (academicYear) query.academicYear = academicYear;
    if (semester) query.semester = semester;

    const reports = await AcademicReport.find(query)
      .populate('course', 'name code')
      .populate('faculty', 'name email')
      .sort({ createdAt: -1 });

    res.json(reports);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get single report
// @route   GET /api/reports/:id
// @access  Private
export const getReport = async (req, res) => {
  try {
    const report = await AcademicReport.findById(req.params.id)
      .populate('course', 'name code')
      .populate('faculty', 'name email');

    if (!report) {
      return res.status(404).json({ message: 'Report not found' });
    }

    res.json(report);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update report
// @route   PUT /api/reports/:id
// @access  Private/Faculty
export const updateReport = async (req, res) => {
  try {
    const report = await AcademicReport.findById(req.params.id);

    if (!report) {
      return res.status(404).json({ message: 'Report not found' });
    }

    // Check authorization
    if (report.faculty.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to update this report' });
    }

    const updatedReport = await AcademicReport.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    )
      .populate('course', 'name code')
      .populate('faculty', 'name email');

    res.json(updatedReport);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete report
// @route   DELETE /api/reports/:id
// @access  Private/Faculty/Admin
export const deleteReport = async (req, res) => {
  try {
    const report = await AcademicReport.findById(req.params.id);

    if (!report) {
      return res.status(404).json({ message: 'Report not found' });
    }

    // Check authorization
    if (report.faculty.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to delete this report' });
    }

    await report.deleteOne();
    res.json({ message: 'Report removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Approve/Reject report
// @route   PUT /api/reports/:id/status
// @access  Private/HOD/Admin
export const updateReportStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const report = await AcademicReport.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    )
      .populate('course', 'name code')
      .populate('faculty', 'name email');

    if (!report) {
      return res.status(404).json({ message: 'Report not found' });
    }

    res.json(report);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
