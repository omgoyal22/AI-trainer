const mongoose = require('mongoose');

const quizResultSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  username: {
    type: String,
    required: true
  },
  assignmentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Assignment'
  },
  adminId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  adminName: {
    type: String
  },
  quizData: {
    type: Object,
    required: true
  },
  userAnswers: {
    type: Object,
    required: true
  },
  evaluation: {
    type: Object,
    required: true
  },
  summary: {
    totalQuestions: Number,
    correct: Number,
    incorrect: Number,
    scorePercentage: Number,
    weakTopics: [String],
    overallFeedback: String
  },
  pptFileName: {
    type: String
  },
  isApproved: {
    type: Boolean,
    default: false
  },
  approvedAt: {
    type: Date
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Index for faster queries
quizResultSchema.index({ userId: 1, createdAt: -1 });
quizResultSchema.index({ username: 1, createdAt: -1 });
quizResultSchema.index({ adminId: 1, isApproved: 1 });
quizResultSchema.index({ assignmentId: 1 });

module.exports = mongoose.model('QuizResult', quizResultSchema);

