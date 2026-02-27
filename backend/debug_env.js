const dotenv = require('dotenv');
const path = require('path');

const envPath = path.join(__dirname, '.env');
const result = dotenv.config({ path: envPath });

console.log("Error:", result.error);
console.log("Parsed keys:", result.parsed ? Object.keys(result.parsed) : "None");
console.log("MONGO_URI raw:", process.env.MONGO_URI);
if (process.env.MONGO_URI) {
    console.log("First 10 chars:", process.env.MONGO_URI.substring(0, 10));
}
