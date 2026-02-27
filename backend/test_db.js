const { MongoMemoryServer } = require('mongodb-memory-server');
const mongoose = require('mongoose');

async function test() {
    console.log("Starting test...");
    try {
        const mongod = await MongoMemoryServer.create();
        const uri = mongod.getUri();
        console.log("URI:", uri);

        await mongoose.connect(uri);
        console.log("Connected successfully!");

        await mongoose.disconnect();
        await mongod.stop();
        console.log("Done.");
    } catch (err) {
        console.error("Test failed:", err);
    }
}

test();
