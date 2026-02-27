const dotenv = require('dotenv');
const path = require('path');
const { GoogleGenerativeAI } = require('@google/generative-ai');

dotenv.config({ path: path.join(__dirname, "config.env") });

async function listModels() {
    try {
        const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
        // Note: listModels is on the genAI instance or model manager depending on SDK version
        // SDK reference says: Not directly available in all versions, but let's try getting a known model metadata
        // or just try a simple generation with a fallback.

        // Actually, for google-generative-ai node sdk, we might not have a direct listModels method on the client instance easily exposed in all versions without searching docs.
        // Let's try to verify the key works at all with a very basic model name first, like 'gemini-1.0-pro'

        const modelNames = ["gemini-1.5-flash", "gemini-1.5-pro", "gemini-1.0-pro", "gemini-pro"];

        console.log("Testing models with key: " + process.env.GEMINI_API_KEY.substring(0, 10) + "...");

        for (const modelName of modelNames) {
            console.log(`Testing model: ${modelName}`);
            try {
                const model = genAI.getGenerativeModel({ model: modelName });
                const result = await model.generateContent("Hello");
                const response = await result.response;
                console.log(`SUCCESS: ${modelName} responded: ${response.text().substring(0, 20)}...`);
                return; // Found a working one
            } catch (error) {
                console.log(`FAILED: ${modelName} - ${error.message}`);
            }
        }

    } catch (error) {
        console.error("Fatal Error:", error);
    }
}

listModels();
