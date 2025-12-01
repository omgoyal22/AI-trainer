
const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs').promises;
const pptService = require('../services/pptService');
const geminiService = require('../services/geminiService');
const QuizResult = require('../models/QuizResult');
const { authenticateToken, isAdmin } = require('../middleware/auth');

const router = express.Router();

// Multer config for PPT uploads
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, path.join(__dirname, '../uploads'));
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + path.extname(file.originalname));
    }
});
const upload = multer({ storage });

// ✅ Generate quiz from PPT (Admin only)
router.post('/generate-quiz-from-ppt', authenticateToken, isAdmin, upload.single('pptFile'), async (req, res, next) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No PPT file uploaded' });
        }

        // Validate file extension
        const ext = path.extname(req.file.originalname).toLowerCase();
        if (ext !== '.ppt' && ext !== '.pptx') {
            return res.status(400).json({ error: 'Invalid file type. Only .ppt and .pptx files are allowed.' });
        }

        const numQuestions = parseInt(req.body.numQuestions) || 5;
        
        console.log(`📄 Processing file: ${req.file.originalname}`);
        const pptContent = await pptService.extractTextFromPPT(req.file.path);
        
        console.log('🤖 Generating quiz...');
        const quiz = await geminiService.generateQuizFromPpt(pptContent, numQuestions);

        // Clean up the uploaded file
        fs.unlink(req.file.path).catch(console.error);

        res.json({ success: true, quiz });
    } catch (error) {
        console.error('Quiz generation error:', error);
        
        // Clean up the uploaded file if it exists
        if (req.file) {
            fs.unlink(req.file.path).catch(console.error);
        }

        // Send appropriate error response
        if (error.message.includes('PPTX extraction failed')) {
            res.status(400).json({ error: 'Failed to read PowerPoint file. Please make sure it\'s not corrupted.' });
        } else if (error.message.includes('Gemini API')) {
            res.status(503).json({ error: 'AI service temporarily unavailable. Please try again later.' });
        } else {
            next(error);
        }
    }
});

// ✅ Test connection
router.get('/test', async (req, res, next) => {
    try {
        const result = await geminiService.testConnection();
        res.json({ success: true, message: result });
    } catch (error) {
        next(error);
    }
});

const Assignment = require('../models/Assignment');

// POST /api/gemini/evaluate-quiz (Protected - requires authentication)
// Now requires assignmentId for students
router.post("/evaluate-quiz", authenticateToken, async (req, res) => {
  const { quiz, userAnswers, pptFileName, assignmentId } = req.body;

  if (!quiz || !userAnswers) {
    return res.status(400).json({ error: "Quiz and answers are required" });
  }

  try {
    // For students, assignmentId is required
    let assignment = null;
    if (req.user.role === 'student') {
      if (!assignmentId) {
        return res.status(400).json({ error: "Assignment ID is required for students" });
      }

      assignment = await Assignment.findById(assignmentId);
      if (!assignment) {
        return res.status(404).json({ error: "Assignment not found" });
      }

      if (assignment.studentId.toString() !== req.user._id.toString()) {
        return res.status(403).json({ error: "Access denied. This assignment is not for you." });
      }

      if (assignment.status === 'completed' || assignment.status === 'graded') {
        return res.status(400).json({ error: "This quiz has already been completed" });
      }
    }

    const evaluation = await geminiService.evaluateAnswers(quiz, userAnswers);
    
    // Save the quiz result to database
    const quizResult = new QuizResult({
      userId: req.user._id,
      username: req.user.username,
      assignmentId: assignmentId || null,
      adminId: assignment ? assignment.adminId : null,
      adminName: assignment ? assignment.adminName : null,
      quizData: quiz,
      userAnswers: userAnswers,
      evaluation: evaluation,
      summary: {
        totalQuestions: evaluation.summary.total_questions,
        correct: evaluation.summary.correct,
        incorrect: evaluation.summary.total_questions - evaluation.summary.correct,
        scorePercentage: evaluation.summary.score_percentage,
        weakTopics: evaluation.summary.weak_topics || [],
        overallFeedback: evaluation.summary.overall_feedback
      },
      pptFileName: pptFileName || 'Unknown',
      isApproved: false // Results need admin approval
    });

    await quizResult.save();

    // Update assignment status if it exists
    if (assignment) {
      assignment.status = 'completed';
      assignment.completedAt = new Date();
      assignment.quizResultId = quizResult._id;
      await assignment.save();
    }

    console.log(`✅ Quiz result saved for user: ${req.user.username}`);

    // For students, don't return evaluation - wait for admin approval
    if (req.user.role === 'student') {
      res.json({ 
        success: true, 
        message: "Quiz submitted successfully. Results will be available after admin approval.",
        resultId: quizResult._id
      });
    } else {
      // For admins, show evaluation immediately
      res.json({ 
        success: true, 
        evaluation,
        resultId: quizResult._id
      });
    }
  } catch (error) {
    console.error('Evaluate quiz error:', error);
    res.status(500).json({ error: error.message });
  }
});




module.exports = router;
