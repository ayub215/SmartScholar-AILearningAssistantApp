const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, "config.env") });

async function testDirectRestApi() {
    const apiKey = process.env.GEMINI_API_KEY;
    const model = 'gemini-1.5-flash';
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

    console.log(`Testing URL: https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=HIDDEN`);

    const data = {
        contents: [{
            parts: [{ text: "Hello, answer me." }]
        }]
    };

    try {
        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        });

        if (!response.ok) {
            console.log(`HTTP Error: ${response.status} ${response.statusText}`);
            const errorText = await response.text();
            console.log(`Error Body: ${errorText}`);
        } else {
            const result = await response.json();
            console.log("SUCCESS!");
            console.log("Response:", JSON.stringify(result, null, 2).substring(0, 200) + "...");
        }
    } catch (error) {
        console.error("Fetch failed:", error);
    }
}

testDirectRestApi();
