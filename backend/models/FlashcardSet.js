const mongoose = require('mongoose');

const flashcardSetSchema = mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: 'User',
    },
    documentId: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: 'Document',
    },
    cards: [{
        question: { type: String, required: true },
        answer: { type: String, required: true },
        difficulty: { type: String, enum: ['Easy', 'Medium', 'Hard'], default: 'Medium' },
        isStarred: { type: Boolean, default: false },
        isReviewed: { type: Boolean, default: false },
    }],
}, {
    timestamps: true,
});

const FlashcardSet = mongoose.model('FlashcardSet', flashcardSetSchema);
module.exports = FlashcardSet;
