const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, "config.env") });

const mongoUri = process.env.MONGO_URI;
console.log("Testing connection to:", mongoUri);

async function check() {
    try {
        await mongoose.connect(mongoUri);
        console.log("Successfully connected to MongoDB Cluster!");
        console.log("Database Name:", mongoose.connection.name);
        console.log("Host:", mongoose.connection.host);

        const admin = mongoose.connection.db.admin();
        const dbs = await admin.listDatabases();
        console.log("Available Databases in Cluster:");
        dbs.databases.forEach(db => console.log(` - ${db.name}`));

        await mongoose.disconnect();
    } catch (err) {
        console.error("Failed to connect to Cluster:", err.message);
    }
}

check();
