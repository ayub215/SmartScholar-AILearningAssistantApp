const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, "config.env") });

const mongoUri = process.env.MONGO_URI;

async function checkData() {
    try {
        await mongoose.connect(mongoUri);
        console.log("Connected to:", mongoose.connection.name);

        const collections = await mongoose.connection.db.listCollections().toArray();
        console.log("Collections in current database:");
        if (collections.length === 0) {
            console.log(" (None found)");
        } else {
            for (const col of collections) {
                const count = await mongoose.connection.db.collection(col.name).countDocuments();
                console.log(` - ${col.name}: ${count} documents`);
            }
        }

        await mongoose.disconnect();
    } catch (err) {
        console.error("Error:", err.message);
    }
}

checkData();
