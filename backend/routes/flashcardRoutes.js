const express = require('express');
const router = express.Router();
const FlashcardSet = require('../models/FlashcardSet');
const { protect } = require('../middleware/authMiddleware');

// @desc    Get all flashcard sets for user or specific document
// @route   GET /api/flashcards
// @access  Private
router.get('/', protect, async (req, res) => {
    try {
        const { documentId } = req.query;
        let query = { userId: req.user._id };
        if (documentId) {
            query.documentId = documentId;
        }

        const sets = await FlashcardSet.find(query)
            .populate('documentId', 'title')
            .sort({ createdAt: -1 });

        res.json(sets);
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
});

// @desc    Get single flashcard set
// @route   GET /api/flashcards/:id
// @access  Private
router.get('/:id', protect, async (req, res) => {
    try {
        const set = await FlashcardSet.findById(req.params.id).populate('documentId', 'title');

        if (set && set.userId.equals(req.user._id)) {
            res.json(set);
        } else {
            res.status(404).json({ message: 'Flashcard set not found' });
        }
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
});

// @desc    Update flashcard set cards status
// @route   PUT /api/flashcards/:id
// @access  Private
router.put('/:id', protect, async (req, res) => {
    try {
        const set = await FlashcardSet.findById(req.params.id);

        if (set && set.userId.equals(req.user._id)) {
            if (req.body.cards) {
                set.cards = req.body.cards;
            }
            await set.save();
            res.json(set);
        } else {
            res.status(404).json({ message: 'Flashcard set not found' });
        }
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
});

// @desc    Delete flashcard set
// @route   DELETE /api/flashcards/:id
// @access  Private
router.delete('/:id', protect, async (req, res) => {
    try {
        const set = await FlashcardSet.findById(req.params.id);

        if (set && set.userId.equals(req.user._id)) {
            await set.deleteOne();
            res.json({ message: 'Flashcard set removed' });
        } else {
            res.status(404).json({ message: 'Flashcard set not found' });
        }
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
});

module.exports = router;
