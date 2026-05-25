const mongoose = require('mongoose');

const GRADES = {
  'O': 10,
  'A+': 9,
  'A': 8,
  'B+': 7,
  'B': 6,
  'C+': 5,
  'C': 4,
  'F': 0
};

const subjectSchema = new mongoose.Schema({
  semesterId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Semester',
    required: true
  },
  name: {
    type: String,
    required: true
  },
  grade: {
    type: String,
    enum: Object.keys(GRADES),
    required: true
  },
  credits: {
    type: Number,
    default: 1,
    min: 0
  },
  gradePoint: {
    type: Number,
    default: 0
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Calculate grade point based on grade
subjectSchema.pre('save', function(next) {
  this.gradePoint = GRADES[this.grade] || 0;
  next();
});

module.exports = mongoose.model('Subject', subjectSchema);
