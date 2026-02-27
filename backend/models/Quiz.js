const mongoose = require('mongoose');

const quizSchema = mongoose.Schema({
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
    questions: [{
        text: { type: String, required: true },
        options: [{ type: String, required: true }],
        correctIndex: { type: Number, required: true },
        explanation: { type: String },
    }],
}, {
    timestamps: true,
});

const Quiz = mongoose.model('Quiz', quizSchema);
module.exports = Quiz;
