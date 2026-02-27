const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, "config.env") });

const mongoUri = process.env.MONGO_URI;

async function deepScan() {
    try {
        await mongoose.connect(mongoUri);
        console.log("Connected to Atlas Cluster");

        const admin = mongoose.connection.db.admin();
        const dbs = await admin.listDatabases();

        console.log("Scanning all databases for documents created after Feb 24, 2026...");
        const cutoffDate = new Date("2026-02-24");

        for (const dbInfo of dbs.databases) {
            console.log(`Checking Database: ${dbInfo.name}`);
            const db = mongoose.connection.useDb(dbInfo.name);
            const collections = await db.db.listCollections().toArray();

            for (const col of collections) {
                // Check for 'documents' or any collection that might have 'createdAt'
                const docs = await db.db.collection(col.name).find({
                    createdAt: { $gte: cutoffDate }
                }).toArray();

                if (docs.length > 0) {
                    console.log(`  * Collection '${col.name}' has ${docs.length} recent documents:`);
                    docs.forEach(d => {
                        console.log(`    - ${d.title || d.name || d._id} (Created: ${new Date(d.createdAt).toLocaleString()})`);
                    });
                }
            }
        }

        await mongoose.disconnect();
    } catch (err) {
        console.error("Error during deep scan:", err.message);
    }
}

deepScan();
