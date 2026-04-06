import Complaint from '../models/Complaint.js';
import Notification from '../models/Notification.js';

// @desc    Create complaint
// @route   POST /api/complaints
// @access  Private/Student
export const createComplaint = async (req, res) => {
  try {
    const { course, subject, description, category, priority } = req.body;

    const complaint = await Complaint.create({
      student: req.user._id,
      course,
      subject,
      description,
      category,
      priority
    });

    const populatedComplaint = await Complaint.findById(complaint._id)
      .populate('student', 'name studentId email')
      .populate('course', 'name code');

    res.status(201).json(populatedComplaint);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get complaints
// @route   GET /api/complaints
// @access  Private
export const getComplaints = async (req, res) => {
  try {
    const { student, course, status, category } = req.query;
    let query = {};

    if (student) query.student = student;
    if (course) query.course = course;
    if (status) query.status = status;
    if (category) query.category = category;

    const complaints = await Complaint.find(query)
      .populate('student', 'name studentId email')
      .populate('course', 'name code')
      .populate('respondedBy', 'name email')
      .sort({ createdAt: -1 });

    res.json(complaints);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get single complaint
// @route   GET /api/complaints/:id
// @access  Private
export const getComplaint = async (req, res) => {
  try {
    const complaint = await Complaint.findById(req.params.id)
      .populate('student', 'name studentId email')
      .populate('course', 'name code')
      .populate('respondedBy', 'name email');

    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found' });
    }

    res.json(complaint);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update complaint status
// @route   PUT /api/complaints/:id
// @access  Private/Faculty/HOD/Admin
export const updateComplaint = async (req, res) => {
  try {
    const { status, response } = req.body;

    const complaint = await Complaint.findById(req.params.id);

    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found' });
    }

    const updateData = { status };
    
    if (response) {
      updateData.response = response;
      updateData.respondedBy = req.user._id;
      updateData.respondedAt = Date.now();
    }

    const updatedComplaint = await Complaint.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    )
      .populate('student', 'name studentId email')
      .populate('course', 'name code')
      .populate('respondedBy', 'name email');

    // Create notification for student
    if (response) {
      await Notification.create({
        recipient: complaint.student,
        sender: req.user._id,
        title: 'Complaint Response',
        message: `Your complaint "${complaint.subject}" has been responded to`,
        type: 'info',
        relatedTo: {
          model: 'Complaint',
          id: complaint._id
        }
      });
    }

    res.json(updatedComplaint);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get random complaints
// @route   GET /api/complaints/random
// @access  Private
export const getRandomComplaints = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 10;
    
    const complaints = await Complaint.aggregate([
      { $sample: { size: limit } }
    ]);

    // Populate the fields
    const populatedComplaints = await Complaint.populate(complaints, [
      { path: 'student', select: 'name studentId email' },
      { path: 'course', select: 'name code' },
      { path: 'respondedBy', select: 'name email' }
    ]);

    res.json(populatedComplaints);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete complaint
// @route   DELETE /api/complaints/:id
// @access  Private/Student/Admin
export const deleteComplaint = async (req, res) => {
  try {
    const complaint = await Complaint.findById(req.params.id);

    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found' });
    }

    // Check authorization
    if (complaint.student.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to delete this complaint' });
    }

    await complaint.deleteOne();
    res.json({ message: 'Complaint removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
