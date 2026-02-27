const express = require('express');
const router = express.Router();
const Activity = require('../models/Activity');
const { protect } = require('../middleware/authMiddleware');

// @desc    Get recent activities
// @route   GET /api/activities
// @access  Private
router.get('/', protect, async (req, res) => {
    try {
        const activities = await Activity.find({ userId: req.user._id })
            .sort({ createdAt: -1 })
            .limit(10);
        res.json(activities);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Record a new activity
// @route   POST /api/activities
// @access  Private
router.post('/', protect, async (req, res) => {
    const { type, title, documentId, relatedId, metadata } = req.body;

    try {
        const activity = await Activity.create({
            userId: req.user._id,
            type,
            title,
            documentId,
            relatedId,
            metadata,
        });
        res.status(201).json(activity);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

module.exports = router;
