const mongoose = require('mongoose');

const assignmentSchema = new mongoose.Schema({
  quizId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Quiz',
    required: true
  },
  adminId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  adminName: {
    type: String,
    required: true
  },
  studentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  studentName: {
    type: String,
    required: true
  },
  status: {
    type: String,
    enum: ['assigned', 'completed', 'graded'],
    default: 'assigned'
  },
  assignedAt: {
    type: Date,
    default: Date.now
  },
  completedAt: {
    type: Date
  },
  quizResultId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'QuizResult'
  }
});

// Index for faster queries
assignmentSchema.index({ studentId: 1, status: 1 });
assignmentSchema.index({ adminId: 1, status: 1 });
assignmentSchema.index({ quizId: 1 });

module.exports = mongoose.model('Assignment', assignmentSchema);

