const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const mongoose = require('mongoose');
const Document = require('../models/Document');
const { protect } = require('../middleware/authMiddleware');

// Configure Multer for file upload
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        const uploadPath = 'uploads/';
        if (!fs.existsSync(uploadPath)) {
            fs.mkdirSync(uploadPath);
        }
        cb(null, uploadPath);
    },
    filename: function (req, file, cb) {
        cb(null, Date.now() + '-' + file.originalname);
    },
});

const upload = multer({
    storage: storage,
    fileFilter: function (req, file, cb) {
        if (file.mimetype === 'application/pdf') {
            cb(null, true);
        } else {
            cb(new Error('Not a PDF file!'), false);
        }
    },
});

// @desc    Upload a document
// @route   POST /api/documents
// @access  Private
router.post('/', protect, upload.single('file'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: 'No file uploaded' });
        }

        const document = await Document.create({
            userId: req.user._id,
            title: req.body.title || req.file.originalname,
            fileUrl: req.file.path, // Store local path for now, easily switchable to S3/Cloudinary
            filePath: req.file.path,
            fileSize: req.file.size,
        });

        res.status(201).json(document);
    } catch (error) {
        res.status(500).json({ message: 'File upload failed', error: error.message });
    }
});

// @desc    Get all documents for user
// @route   GET /api/documents
// @access  Private
router.get('/', protect, async (req, res) => {
    try {
        const documents = await Document.aggregate([
            { $match: { userId: new (require('mongoose')).Types.ObjectId(String(req.user._id)) } },
            {
                $lookup: {
                    from: 'flashcardsets',
                    localField: '_id',
                    foreignField: 'documentId',
                    as: 'flashcards'
                }
            },
            {
                $lookup: {
                    from: 'quizzes',
                    localField: '_id',
                    foreignField: 'documentId',
                    as: 'quizzes'
                }
            },
            {
                $addFields: {
                    flashcardCount: { $size: '$flashcards' },
                    quizCount: { $size: '$quizzes' }
                }
            },
            {
                $project: {
                    title: 1,
                    fileUrl: 1,
                    filePath: 1,
                    fileSize: 1,
                    createdAt: 1,
                    flashcardCount: 1,
                    quizCount: 1
                }
            },
            { $sort: { createdAt: -1 } }
        ]);
        res.json(documents);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
});

// @desc    Get single document
// @route   GET /api/documents/:id
// @access  Private
router.get('/:id', protect, async (req, res) => {
    try {
        const document = await Document.findById(req.params.id);

        if (document && document.userId.equals(req.user._id)) {
            res.json(document);
        } else {
            res.status(404).json({ message: 'Document not found' });
        }
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
});

// @desc    Delete document
// @route   DELETE /api/documents/:id
// @access  Private
router.delete('/:id', protect, async (req, res) => {
    try {
        const document = await Document.findById(req.params.id);

        if (document && document.userId.equals(req.user._id)) {
            // Delete file from filesystem
            if (fs.existsSync(document.filePath)) {
                fs.unlinkSync(document.filePath);
            }

            await document.deleteOne();
            res.json({ message: 'Document removed' });
        } else {
            res.status(404).json({ message: 'Document not found' });
        }
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
});

module.exports = router;
