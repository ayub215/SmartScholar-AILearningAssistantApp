const mongoose = require('mongoose');

const activitySchema = mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: 'User',
    },
    type: {
        type: String,
        required: true,
        enum: ['UPLOAD', 'VIEW', 'ATTEMPT'],
    },
    title: {
        type: String,
        required: true,
    },
    documentId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Document',
    },
    relatedId: {
        type: mongoose.Schema.Types.ObjectId,
    },
    metadata: {
        type: Object,
        default: {},
    },
}, {
    timestamps: true,
});

const Activity = mongoose.model('Activity', activitySchema);
module.exports = Activity;
