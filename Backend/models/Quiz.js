const mongoose = require('mongoose');

const quizSchema = new mongoose.Schema({
  adminId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  adminName: {
    type: String,
    required: true
  },
  title: {
    type: String,
    required: true,
    trim: true
  },
  quizData: {
    type: Object,
    required: true
  },
  pptFileName: {
    type: String
  },
  description: {
    type: String,
    trim: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Index for faster queries
quizSchema.index({ adminId: 1, createdAt: -1 });

module.exports = mongoose.model('Quiz', quizSchema);

