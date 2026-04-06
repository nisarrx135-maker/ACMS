import mongoose from 'mongoose';

const complianceRuleSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Rule name is required'],
    trim: true
  },
  description: String,
  category: {
    type: String,
    enum: ['attendance', 'marks', 'syllabus', 'report'],
    required: true
  },
  threshold: {
    type: Number,
    min: 0,
    max: 100,
    required: true
  },
  type: {
    type: String,
    enum: ['percentage', 'count'],
    default: 'percentage'
  },
  severity: {
    type: String,
    enum: ['low', 'medium', 'high'],
    default: 'medium'
  },
  department: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Department'
  },
  course: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course'
  },
  isActive: {
    type: Boolean,
    default: true
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

const ComplianceRule = mongoose.model('ComplianceRule', complianceRuleSchema);

export default ComplianceRule;
