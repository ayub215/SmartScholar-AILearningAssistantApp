const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

const connectDB = async () => {
    try {
        let mongoUri = process.env.MONGO_URI;


        let connectionString = mongoUri;

        if (!mongoUri) {
            const mongod = await MongoMemoryServer.create();
            connectionString = mongod.getUri();
        } else {
            // If URI exists, try to verify it isn't broken before connecting, 
            // but mongoose.connect will handle connection errors.
            // We want to fallback if it fails.
        }

        try {
            if (!connectionString) throw new Error("Connection string is null");
            await mongoose.connect(connectionString);
            console.log(`MongoDB Connected: ${mongoose.connection.host}`);
        } catch (connError) {
            if (mongoUri) { // If we tried user provided URI and failed, try memory server
                console.log("Could not connect to provided URI. Fallback to In-Memory Database...");
                const mongod = await MongoMemoryServer.create();
                connectionString = mongod.getUri();
                await mongoose.connect(connectionString);
                console.log(`MongoDB Connected (In-Memory Fallback): ${mongoose.connection.host}`);
            } else {
                throw connError; // If we were already using memory server and failed, rethrow
            }
        }

    } catch (error) {
        console.error(`Error: ${error.message}`);
        console.error(error.stack);
        process.exit(1);
    }
};

module.exports = connectDB;
