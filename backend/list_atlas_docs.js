const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, "config.env") });

const mongoUri = process.env.MONGO_URI;

async function listDocs() {
    try {
        await mongoose.connect(mongoUri);
        console.log("Connected to:", mongoose.connection.name);

        const db = mongoose.connection.db;
        const docs = await db.collection('documents').find({}).sort({ createdAt: -1 }).toArray();

        console.log("Documents in Atlas (sorted by newest):");
        if (docs.length === 0) {
            console.log(" (No documents found)");
        } else {
            docs.forEach(doc => {
                const date = doc.createdAt ? new Date(doc.createdAt).toLocaleString() : "No Date";
                console.log(` - Title: ${doc.title} | Created: ${date}`);
            });
        }

        await mongoose.disconnect();
    } catch (err) {
        console.error("Error:", err.message);
    }
}

listDocs();
