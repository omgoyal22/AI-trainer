const express = require('express');
const Quiz = require('../models/Quiz');
const { authenticateToken, isAdmin } = require('../middleware/auth');

const router = express.Router();

// Save a generated quiz (Admin only)
router.post('/save', authenticateToken, isAdmin, async (req, res) => {
  try {
    const { title, quizData, pptFileName, description } = req.body;

    if (!title || !quizData) {
      return res.status(400).json({ message: 'Title and quiz data are required' });
    }

    const quiz = new Quiz({
      adminId: req.user._id,
      adminName: req.user.username,
      title,
      quizData,
      pptFileName: pptFileName || 'Unknown',
      description: description || ''
    });

    await quiz.save();

    res.json({
      success: true,
      message: 'Quiz saved successfully',
      quiz
    });
  } catch (error) {
    console.error('Error saving quiz:', error);
    res.status(500).json({ message: 'Error saving quiz', error: error.message });
  }
});

// Get all quizzes created by current admin
router.get('/my-quizzes', authenticateToken, isAdmin, async (req, res) => {
  try {
    const quizzes = await Quiz.find({ adminId: req.user._id })
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: quizzes.length,
      quizzes
    });
  } catch (error) {
    console.error('Error fetching quizzes:', error);
    res.status(500).json({ message: 'Error fetching quizzes', error: error.message });
  }
});

// Get single quiz by ID
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id);

    if (!quiz) {
      return res.status(404).json({ message: 'Quiz not found' });
    }

    // Check if user has access
    if (quiz.adminId.toString() !== req.user._id.toString() && req.user.role !== 'student') {
      return res.status(403).json({ message: 'Access denied' });
    }

    res.json({ success: true, quiz });
  } catch (error) {
    console.error('Error fetching quiz:', error);
    res.status(500).json({ message: 'Error fetching quiz', error: error.message });
  }
});

// Delete quiz (Admin only, own quizzes)
router.delete('/:id', authenticateToken, isAdmin, async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id);

    if (!quiz) {
      return res.status(404).json({ message: 'Quiz not found' });
    }

    if (quiz.adminId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied. You can only delete your own quizzes.' });
    }

    await Quiz.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Quiz deleted successfully' });
  } catch (error) {
    console.error('Error deleting quiz:', error);
    res.status(500).json({ message: 'Error deleting quiz', error: error.message });
  }
});

module.exports = router;

