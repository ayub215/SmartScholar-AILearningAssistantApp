const mongoose = require('mongoose');

const mongoUri = "mongodb+srv://ayubhassan908_db_user:8Kfolwi49mrycdUY@cluster0.bswgcxe.mongodb.net/";

async function checkAlternative() {
    try {
        console.log("Testing alternative connection string...");
        await mongoose.connect(mongoUri);
        console.log("Connected to Cluster:", mongoose.connection.host);

        const admin = mongoose.connection.db.admin();
        const dbs = await admin.listDatabases();
        console.log("Available Databases:");
        for (const dbInfo of dbs.databases) {
            console.log(` - ${dbInfo.name}`);
            // Check collections in each DB if not internal
            if (!['admin', 'local', 'config'].includes(dbInfo.name)) {
                const db = mongoose.connection.useDb(dbInfo.name);
                const collections = await db.db.listCollections().toArray();
                for (const col of collections) {
                    const count = await db.db.collection(col.name).countDocuments();
                    console.log(`    * ${col.name}: ${count} docs`);
                }
            }
        }

        await mongoose.disconnect();
    } catch (err) {
        console.error("Failed to connect to alternative Cluster:", err.message);
    }
}

checkAlternative();
