const express = require('express');
const router = express.Router();
const Quiz = require('../models/Quiz');
const QuizAttempt = require('../models/QuizAttempt');
const { protect } = require('../middleware/authMiddleware');

// @desc    Get all quizzes for user or specific document
// @route   GET /api/quizzes
// @access  Private
router.get('/', protect, async (req, res) => {
    try {
        const { documentId } = req.query;
        let query = { userId: req.user._id };
        if (documentId) {
            query.documentId = documentId;
        }

        const quizzes = await Quiz.find(query)
            .populate('documentId', 'title')
            .sort({ createdAt: -1 });

        // Fetch latest attempt for each quiz to show score
        const quizzesWithScores = await Promise.all(quizzes.map(async (quiz) => {
            const latestAttempt = await QuizAttempt.findOne({ quizId: quiz._id })
                .sort({ createdAt: -1 })
                .select('score');
            return {
                ...quiz.toObject(),
                latestScore: latestAttempt ? latestAttempt.score : null
            };
        }));

        res.json(quizzesWithScores);
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
});

// @desc    Get single quiz
// @route   GET /api/quizzes/:id
// @access  Private
router.get('/:id', protect, async (req, res) => {
    try {
        const quiz = await Quiz.findById(req.params.id).populate('documentId', 'title');

        if (quiz && quiz.userId.equals(req.user._id)) {
            res.json(quiz);
        } else {
            res.status(404).json({ message: 'Quiz not found' });
        }
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
});

// @desc    Delete quiz
// @route   DELETE /api/quizzes/:id
// @access  Private
router.delete('/:id', protect, async (req, res) => {
    try {
        const quiz = await Quiz.findById(req.params.id);

        if (quiz && quiz.userId.equals(req.user._id)) {
            await quiz.deleteOne();
            res.json({ message: 'Quiz removed' });
        } else {
            res.status(404).json({ message: 'Quiz not found' });
        }
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
});

// @desc    Submit quiz attempt
// @route   POST /api/quizzes/:id/attempt
// @access  Private
router.post('/:id/attempt', protect, async (req, res) => {
    const { score, totalQuestions, answers } = req.body;

    try {
        const quiz = await Quiz.findById(req.params.id);
        if (!quiz) return res.status(404).json({ message: 'Quiz not found' });

        const attempt = await QuizAttempt.create({
            userId: req.user._id,
            quizId: quiz._id,
            score,
            totalQuestions,
            answers
        });

        res.status(201).json(attempt);
    } catch (error) {
        res.status(500).json({ message: 'Attempt submission failed' });
    }
});

// @desc    Get quiz attempts
// @route   GET /api/quizzes/:id/attempts
// @access  Private
router.get('/:id/attempts', protect, async (req, res) => {
    try {
        const attempts = await QuizAttempt.find({
            quizId: req.params.id,
            userId: req.user._id
        }).sort({ createdAt: -1 });

        res.json(attempts);
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
});

module.exports = router;
