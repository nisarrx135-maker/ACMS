import mongoose from 'mongoose';

const syllabusProgressSchema = new mongoose.Schema({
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
  completionPercentage: {
    type: Number,
    required: true,
    min: 0,
    max: 100
  },
  topics: [{
    name: String,
    isCompleted: Boolean,
    completedDate: Date
  }],
  weekNumber: {
    type: Number,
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
  remarks: String,
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

syllabusProgressSchema.index({ course: 1, weekNumber: 1 });

const SyllabusProgress = mongoose.model('SyllabusProgress', syllabusProgressSchema);

export default SyllabusProgress;
