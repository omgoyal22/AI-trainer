const express = require('express');
const Assignment = require('../models/Assignment');
const Quiz = require('../models/Quiz');
const User = require('../models/User');
const QuizResult = require('../models/QuizResult');
const { authenticateToken, isAdmin } = require('../middleware/auth');

const router = express.Router();

// Get all students (Admin only)
router.get('/students', authenticateToken, isAdmin, async (req, res) => {
  try {
    const students = await User.find({ role: 'student' })
      .select('username fullName email _id')
      .sort({ username: 1 });

    res.json({
      success: true,
      count: students.length,
      students
    });
  } catch (error) {
    console.error('Error fetching students:', error);
    res.status(500).json({ message: 'Error fetching students', error: error.message });
  }
});

// Assign quiz to student (Admin only)
router.post('/assign', authenticateToken, isAdmin, async (req, res) => {
  try {
    const { quizId, studentId } = req.body;

    if (!quizId || !studentId) {
      return res.status(400).json({ message: 'Quiz ID and Student ID are required' });
    }

    // Verify quiz exists and belongs to admin
    const quiz = await Quiz.findById(quizId);
    if (!quiz) {
      return res.status(404).json({ message: 'Quiz not found' });
    }

    if (quiz.adminId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied. You can only assign your own quizzes.' });
    }

    // Verify student exists
    const student = await User.findById(studentId);
    if (!student || student.role !== 'student') {
      return res.status(404).json({ message: 'Student not found' });
    }

    // Check if already assigned
    const existingAssignment = await Assignment.findOne({
      quizId,
      studentId,
      status: 'assigned'
    });

    if (existingAssignment) {
      return res.status(400).json({ message: 'Quiz is already assigned to this student' });
    }

    const assignment = new Assignment({
      quizId,
      adminId: req.user._id,
      adminName: req.user.username,
      studentId,
      studentName: student.username,
      status: 'assigned'
    });

    await assignment.save();

    res.json({
      success: true,
      message: 'Quiz assigned successfully',
      assignment
    });
  } catch (error) {
    console.error('Error assigning quiz:', error);
    res.status(500).json({ message: 'Error assigning quiz', error: error.message });
  }
});

// Get all assignments for current admin
router.get('/my-assignments', authenticateToken, isAdmin, async (req, res) => {
  try {
    const assignments = await Assignment.find({ adminId: req.user._id })
      .populate('quizId', 'title pptFileName')
      .populate('studentId', 'username fullName email')
      .sort({ assignedAt: -1 });

    res.json({
      success: true,
      count: assignments.length,
      assignments
    });
  } catch (error) {
    console.error('Error fetching assignments:', error);
    res.status(500).json({ message: 'Error fetching assignments', error: error.message });
  }
});

// Get assigned quizzes for current student
router.get('/my-assigned-quizzes', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'student') {
      return res.status(403).json({ message: 'Access denied. Students only.' });
    }

    const assignments = await Assignment.find({
      studentId: req.user._id,
      status: { $in: ['assigned', 'completed'] }
    })
      .populate('quizId', 'title quizData pptFileName description')
      .populate('adminId', 'username fullName')
      .sort({ assignedAt: -1 });

    res.json({
      success: true,
      count: assignments.length,
      assignments
    });
  } catch (error) {
    console.error('Error fetching assigned quizzes:', error);
    res.status(500).json({ message: 'Error fetching assigned quizzes', error: error.message });
  }
});

// Get pending results for admin approval
router.get('/pending-approvals', authenticateToken, isAdmin, async (req, res) => {
  try {
    const results = await QuizResult.find({
      adminId: req.user._id,
      isApproved: false
    })
      .populate('userId', 'username fullName email')
      .populate('assignmentId', 'quizId')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: results.length,
      results
    });
  } catch (error) {
    console.error('Error fetching pending approvals:', error);
    res.status(500).json({ message: 'Error fetching pending approvals', error: error.message });
  }
});

// Approve quiz result (Admin only)
router.post('/approve/:resultId', authenticateToken, isAdmin, async (req, res) => {
  try {
    const result = await QuizResult.findById(req.params.resultId);

    if (!result) {
      return res.status(404).json({ message: 'Result not found' });
    }

    if (result.adminId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied. You can only approve results from your assigned quizzes.' });
    }

    if (result.isApproved) {
      return res.status(400).json({ message: 'Result is already approved' });
    }

    result.isApproved = true;
    result.approvedAt = new Date();
    await result.save();

    // Update assignment status
    if (result.assignmentId) {
      await Assignment.findByIdAndUpdate(result.assignmentId, {
        status: 'graded',
        completedAt: new Date()
      });
    }

    res.json({
      success: true,
      message: 'Result approved successfully',
      result
    });
  } catch (error) {
    console.error('Error approving result:', error);
    res.status(500).json({ message: 'Error approving result', error: error.message });
  }
});

module.exports = router;

