const express = require('express');
const router = express.Router();
const fs = require('fs');
const pdf = require('pdf-parse');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const Document = require('../models/Document');
const FlashcardSet = require('../models/FlashcardSet');
const Quiz = require('../models/Quiz');
const { protect } = require('../middleware/authMiddleware');

// Helper to extract text from PDF
const extractText = async (filePath) => {
    try {
        if (!fs.existsSync(filePath)) return "";
        const dataBuffer = fs.readFileSync(filePath);
        const data = await pdf(dataBuffer);
        return data.text || "";
    } catch (error) {
        console.error("Text extraction failed:", error);
        return "";
    }
};

// @desc    Chat with document
router.post('/chat', protect, async (req, res) => {
    const { documentId, message } = req.body;

    try {
        const document = await Document.findById(documentId);
        if (!document) return res.status(404).json({ message: 'Document not found' });

        let docText = document.extractedText;
        if (!docText) {
            console.log("!!! EXTRACTING TEXT (FIRST TIME) !!!");
            docText = await extractText(document.filePath);
            document.extractedText = docText;
            await document.save();
        }

        const truncatedText = docText.substring(0, 30000);
        const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

        const prompt = `Context: ${truncatedText}\n\nUser Question: ${message}\n\nAnswer based on context. Concisely.`;
        const result = await model.generateContent(prompt);
        const text = result.response.text();

        res.json({ reply: text });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'AI processing failed' });
    }
});

// @desc    Generate Summary
router.post('/summary', protect, async (req, res) => {
    const { documentId } = req.body;

    try {
        const document = await Document.findById(documentId);
        if (!document) return res.status(404).json({ message: 'Document not found' });

        let docText = document.extractedText;
        if (!docText) {
            docText = await extractText(document.filePath);
            document.extractedText = docText;
            await document.save();
        }

        const truncatedText = docText.substring(0, 30000);
        const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

        const prompt = `Summarize precisely:\n\n${truncatedText}`;
        const result = await model.generateContent(prompt);
        const text = result.response.text();

        document.summary = text;
        await document.save();
        res.json({ summary: text });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Summary failed' });
    }
});

// @desc    Generate Flashcards
router.post('/flashcards', protect, async (req, res) => {
    const { documentId, amount = 10 } = req.body;

    try {
        const document = await Document.findById(documentId);
        if (!document) return res.status(404).json({ message: 'Document not found' });

        let docText = document.extractedText;
        if (!docText) {
            docText = await extractText(document.filePath);
            document.extractedText = docText;
            await document.save();
        }

        const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
        const model = genAI.getGenerativeModel({
            model: "gemini-1.5-flash",
            generationConfig: { responseMimeType: "application/json" }
        });

        const prompt = `Generate ${amount} flashcards from this text as a JSON array of objects with "question", "answer", and "difficulty" (Easy/Medium/Hard) keys.
        Text: ${docText.substring(0, 30000)}`;

        const result = await model.generateContent(prompt);
        const cardsData = JSON.parse(result.response.text());

        const flashcardSet = await FlashcardSet.create({
            userId: req.user._id,
            documentId,
            cards: cardsData
        });

        res.json(flashcardSet);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Flashcards failed' });
    }
});

// @desc    Generate Quiz
router.post('/quiz', protect, async (req, res) => {
    const { documentId, amount = 5 } = req.body;

    try {
        const document = await Document.findById(documentId);
        if (!document) return res.status(404).json({ message: 'Document not found' });

        let docText = document.extractedText;
        if (!docText) {
            docText = await extractText(document.filePath);
            document.extractedText = docText;
            await document.save();
        }

        const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
        const model = genAI.getGenerativeModel({
            model: "gemini-1.5-flash",
            generationConfig: { responseMimeType: "application/json" }
        });

        const prompt = `Create a ${amount}-question MCQ quiz as a JSON array of objects with "text", "options" (4 strings), "correctIndex" (0-3), and "explanation".
        Text: ${docText.substring(0, 30000)}`;

        const result = await model.generateContent(prompt);
        const questionsData = JSON.parse(result.response.text());

        const quiz = await Quiz.create({
            userId: req.user._id,
            documentId,
            questions: questionsData
        });

        res.json(quiz);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Quiz failed' });
    }
});

module.exports = router;
