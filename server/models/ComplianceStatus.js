import mongoose from 'mongoose';

const complianceStatusSchema = new mongoose.Schema({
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
  department: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Department',
    required: true
  },
  weekNumber: {
    type: Number,
    required: true
  },
  academicYear: {
    type: String,
    required: true
  },
  compliance: {
    attendance: {
      status: {
        type: String,
        enum: ['compliant', 'non-compliant', 'pending'],
        default: 'pending'
      },
      lastUpdated: Date,
      details: String
    },
    marks: {
      status: {
        type: String,
        enum: ['compliant', 'non-compliant', 'pending'],
        default: 'pending'
      },
      lastUpdated: Date,
      details: String
    },
    syllabus: {
      status: {
        type: String,
        enum: ['compliant', 'non-compliant', 'pending'],
        default: 'pending'
      },
      lastUpdated: Date,
      percentage: Number,
      details: String
    },
    report: {
      status: {
        type: String,
        enum: ['compliant', 'non-compliant', 'pending'],
        default: 'pending'
      },
      lastUpdated: Date,
      details: String
    }
  },
  overallPercentage: {
    type: Number,
    default: 0,
    min: 0,
    max: 100
  },
  overallStatus: {
    type: String,
    enum: ['compliant', 'non-compliant', 'partial'],
    default: 'partial'
  },
  violationCount: {
    type: Number,
    default: 0
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Calculate overall compliance percentage
complianceStatusSchema.methods.calculateOverallCompliance = function() {
  let compliantCount = 0;
  let totalChecks = 4;
  
  if (this.compliance.attendance.status === 'compliant') compliantCount++;
  if (this.compliance.marks.status === 'compliant') compliantCount++;
  if (this.compliance.syllabus.status === 'compliant') compliantCount++;
  if (this.compliance.report.status === 'compliant') compliantCount++;
  
  this.overallPercentage = (compliantCount / totalChecks) * 100;
  
  if (this.overallPercentage === 100) {
    this.overallStatus = 'compliant';
  } else if (this.overallPercentage === 0) {
    this.overallStatus = 'non-compliant';
  } else {
    this.overallStatus = 'partial';
  }
  
  return this.overallPercentage;
};

complianceStatusSchema.index({ faculty: 1, course: 1, weekNumber: 1 });

const ComplianceStatus = mongoose.model('ComplianceStatus', complianceStatusSchema);

export default ComplianceStatus;
