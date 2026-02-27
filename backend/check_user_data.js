const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, "config.env") });

const mongoUri = process.env.MONGO_URI;

async function checkUsers() {
    try {
        await mongoose.connect(mongoUri);
        console.log("Connected to Atlas");

        const db = mongoose.connection.db;
        const users = await db.collection('users').find({}).toArray();
        const documents = await db.collection('documents').find({}).toArray();

        console.log("Users and their Document counts:");
        for (const user of users) {
            const userDocs = documents.filter(d => d.userId.toString() === user._id.toString());
            console.log(` - User: ${user.name} (${user.email}) | ID: ${user._id} | Docs: ${userDocs.length}`);
            userDocs.forEach(d => {
                const date = d.createdAt ? new Date(d.createdAt).toLocaleString() : "No Date";
                console.log(`    * ${d.title} (${date})`);
            });
        }

        await mongoose.disconnect();
    } catch (err) {
        console.error("Error:", err.message);
    }
}

checkUsers();
