import mongoose from 'mongoose';

const academicReportSchema = new mongoose.Schema({
  faculty: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  course: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course',
    required: true
  },
  reportType: {
    type: String,
    enum: ['weekly', 'monthly', 'semester'],
    required: true
  },
  title: {
    type: String,
    required: true
  },
  content: {
    type: String,
    required: true
  },
  academicYear: {
    type: String,
    required: true
  },
  semester: {
    type: Number,
    required: true
  },
  deadline: {
    type: Date,
    required: true
  },
  submittedAt: {
    type: Date,
    default: Date.now
  },
  isLate: {
    type: Boolean,
    default: false
  },
  status: {
    type: String,
    enum: ['submitted', 'pending', 'approved', 'rejected'],
    default: 'submitted'
  }
}, {
  timestamps: true
});

academicReportSchema.pre('save', function(next) {
  if (this.submittedAt > this.deadline) {
    this.isLate = true;
  }
  next();
});

const AcademicReport = mongoose.model('AcademicReport', academicReportSchema);

export default AcademicReport;
