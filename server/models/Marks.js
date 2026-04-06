import mongoose from 'mongoose';

const marksSchema = new mongoose.Schema({
  course: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course',
    required: true
  },
  faculty: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  examType: {
    type: String,
    enum: ['internal1', 'internal2', 'internal3', 'assignment', 'quiz'],
    required: true
  },
  semester: {
    type: Number,
    required: true
  },
  academicYear: {
    type: String,
    required: true
  },
  maxMarks: {
    type: Number,
    required: true
  },
  students: [{
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    marksObtained: {
      type: Number,
      required: true,
      min: 0
    }
  }],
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
  }
}, {
  timestamps: true
});

// Check if submission is late
marksSchema.pre('save', function(next) {
  if (this.submittedAt > this.deadline) {
    this.isLate = true;
  }
  next();
});

marksSchema.index({ course: 1, examType: 1 });

const Marks = mongoose.model('Marks', marksSchema);

export default Marks;
