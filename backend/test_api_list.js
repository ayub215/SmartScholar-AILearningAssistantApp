const fs = require('fs');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, "config.env") });

async function listModelsDirect() {
    const apiKey = process.env.GEMINI_API_KEY;
    const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`;

    console.log(`Querying Models: ${url.replace(apiKey, 'HIDDEN')}`);

    try {
        const response = await fetch(url);
        if (!response.ok) {
            console.log(`HTTP Error: ${response.status} ${response.statusText}`);
            console.log(await response.text());
        } else {
            const data = await response.json();
            let output = "Available Models:\n";
            if (data.models) {
                data.models.forEach(m => {
                    output += `- ${m.name} (${m.supportedGenerationMethods})\n`;
                });
            } else {
                output += "No models found in response.\n";
                output += JSON.stringify(data, null, 2);
            }
            fs.writeFileSync('models_list.txt', output);
            console.log("Written to models_list.txt");
        }
    } catch (error) {
        console.error("Fetch failed:", error);
    }
}

listModelsDirect();
