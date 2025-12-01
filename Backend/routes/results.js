const express = require('express');
const QuizResult = require('../models/QuizResult');
const { authenticateToken, isAdmin } = require('../middleware/auth');

const router = express.Router();

// Get all results (Admin only) - Now shows only current admin's own results
router.get('/all', authenticateToken, isAdmin, async (req, res) => {
  try {
    // Filter results by current admin's userId so each admin sees only their own activities
    const results = await QuizResult.find({ userId: req.user._id })
      .populate('userId', 'username fullName email')
      .sort({ createdAt: -1 })
      .limit(100);

    res.json({
      success: true,
      count: results.length,
      results
    });
  } catch (error) {
    console.error('Error fetching all results:', error);
    res.status(500).json({ message: 'Error fetching results', error: error.message });
  }
});

// Get results for current user (students see only approved results)
router.get('/my-results', authenticateToken, async (req, res) => {
  try {
    let query = { userId: req.user._id };
    
    // Students can only see approved results
    if (req.user.role === 'student') {
      query.isApproved = true;
    }
    // Admins see all their own results (approved or not)

    const results = await QuizResult.find(query)
      .sort({ createdAt: -1 })
      .limit(50);

    res.json({
      success: true,
      count: results.length,
      results
    });
  } catch (error) {
    console.error('Error fetching user results:', error);
    res.status(500).json({ message: 'Error fetching results', error: error.message });
  }
});

// Get single result by ID (students can only see approved results)
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const result = await QuizResult.findById(req.params.id);

    if (!result) {
      return res.status(404).json({ message: 'Result not found' });
    }

    // Check if user has access to this result
    if (result.userId.toString() !== req.user._id.toString() && result.adminId?.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }

    // Students can only see approved results
    if (req.user.role === 'student' && !result.isApproved) {
      return res.status(403).json({ message: 'This result is pending admin approval' });
    }

    res.json({ success: true, result });
  } catch (error) {
    console.error('Error fetching result:', error);
    res.status(500).json({ message: 'Error fetching result', error: error.message });
  }
});

// Delete result (Only own result - applies to both students and admins)
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const result = await QuizResult.findById(req.params.id);

    if (!result) {
      return res.status(404).json({ message: 'Result not found' });
    }

    // Check if user has permission to delete - must be their own result
    if (result.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied. You can only delete your own results.' });
    }

    await QuizResult.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Result deleted successfully' });
  } catch (error) {
    console.error('Error deleting result:', error);
    res.status(500).json({ message: 'Error deleting result', error: error.message });
  }
});

// Get statistics (Admin only) - Now shows only current admin's own stats
router.get('/stats/overview', authenticateToken, isAdmin, async (req, res) => {
  try {
    const userId = req.user._id;
    
    // Filter all queries by current admin's userId
    const totalResults = await QuizResult.countDocuments({ userId });
    const totalStudents = 1; // Admin themselves (since we're filtering by their userId)
    
    const avgScores = await QuizResult.aggregate([
      { $match: { userId: userId } },
      {
        $group: {
          _id: null,
          averageScore: { $avg: '$summary.scorePercentage' },
          totalQuestions: { $sum: '$summary.totalQuestions' },
          totalCorrect: { $sum: '$summary.correct' }
        }
      }
    ]);

    res.json({
      success: true,
      stats: {
        totalResults,
        totalStudents,
        averageScore: avgScores[0]?.averageScore || 0,
        totalQuestions: avgScores[0]?.totalQuestions || 0,
        totalCorrect: avgScores[0]?.totalCorrect || 0
      }
    });
  } catch (error) {
    console.error('Error fetching stats:', error);
    res.status(500).json({ message: 'Error fetching statistics', error: error.message });
  }
});

// Get personal statistics for current user
router.get('/stats/my-overview', authenticateToken, async (req, res) => {
  try {
    const userId = req.user._id;
    
    const totalQuizzes = await QuizResult.countDocuments({ userId });
    
    if (totalQuizzes === 0) {
      return res.json({
        success: true,
        stats: {
          totalQuizzes: 0,
          averageScore: 0,
          totalCorrect: 0,
          bestScore: 0
        }
      });
    }
    
    const userStats = await QuizResult.aggregate([
      { $match: { userId: userId } },
      {
        $group: {
          _id: null,
          averageScore: { $avg: '$summary.scorePercentage' },
          totalCorrect: { $sum: '$summary.correct' },
          bestScore: { $max: '$summary.scorePercentage' }
        }
      }
    ]);

    res.json({
      success: true,
      stats: {
        totalQuizzes,
        averageScore: userStats[0]?.averageScore || 0,
        totalCorrect: userStats[0]?.totalCorrect || 0,
        bestScore: userStats[0]?.bestScore || 0
      }
    });
  } catch (error) {
    console.error('Error fetching user stats:', error);
    res.status(500).json({ message: 'Error fetching user statistics', error: error.message });
  }
});

module.exports = router;

