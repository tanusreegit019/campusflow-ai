const axios = require('axios');

const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';

const generateQuizFromGroq = async (topic, count, difficulty) => {
    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey) throw new Error("GROQ_API_KEY is not configured on the server.");

    const prompt = `
Generate ${count} ${difficulty} level multiple-choice questions about "${topic}".
Format the output as a STRICT JSON array of objects with this schema:
[
  {
    "question": "string",
    "options": ["string", "string", "string", "string"], (exactly 4 options)
    "correctAnswerIndex": number (0-3 index of the correct answer)
  }
]
Ensure the questions are accurate, relevant, and contain no duplicates. Do not include markdown formatting (like \`\`\`json). Just the raw JSON array.
`;

    try {
        const response = await axios.post(GROQ_API_URL, {
            model: 'llama-3.1-8b-instant',
            messages: [
                { role: 'system', content: "You are a quiz generation assistant. Output strictly valid JSON arrays only." },
                { role: 'user', content: prompt }
            ],
            temperature: 0.7,
            max_tokens: 2048
        }, {
            headers: {
                'Authorization': `Bearer ${apiKey}`,
                'Content-Type': 'application/json'
            }
        });

        const content = response.data.choices[0].message.content;
        const cleanedResponse = content.replace(/```json\n?|\n?```/g, '').trim();

        let questions = JSON.parse(cleanedResponse);

        return questions.slice(0, count).map(q => ({
            question: q.question,
            options: q.options.slice(0, 4),
            correctAnswerIndex: Math.min(Math.max(q.correctAnswerIndex ?? q.correctAnswer, 0), 3)
        }));

    } catch (error) {
        console.error("Groq MCQ Generation Error:", error?.response?.data || error.message);
        throw new Error("Failed to generate MCQ quiz from AI service.");
    }
};

const generateCodingFromGroq = async (topic, language, difficulty) => {
    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey) throw new Error("GROQ_API_KEY is not configured on the server.");

    const prompt = `
Generate a single ${difficulty} level coding challenge about "${topic}" in ${language}.
Return ONLY the raw JSON object. Do not use markdown formatting (no \`\`\`json).
Ensure all strings are properly escaped.
Format:
{
  "problemStatement": "Problem description",
  "inputFormat": "...",
  "outputFormat": "...",
  "sampleInput": "...",
  "sampleOutput": "...",
  "testCases": [{"input": "...", "expectedOutput": "..."}]
}
`;

    try {
        const response = await axios.post(GROQ_API_URL, {
            model: 'llama-3.1-8b-instant',
            messages: [
                { role: 'system', content: "You are a coding challenge generator. Output strictly valid JSON objects only." },
                { role: 'user', content: prompt }
            ],
            temperature: 0.7,
            max_tokens: 2048
        }, {
            headers: {
                'Authorization': `Bearer ${apiKey}`,
                'Content-Type': 'application/json'
            }
        });

        const content = response.data.choices[0].message.content;
        const firstOpen = content.indexOf('{');
        const lastClose = content.lastIndexOf('}');

        if (firstOpen === -1 || lastClose === -1) {
            throw new Error("No JSON object found in response");
        }

        const jsonString = content.substring(firstOpen, lastClose + 1);
        return JSON.parse(jsonString);

    } catch (error) {
        console.error("Groq Coding Generation Error:", error?.response?.data || error.message);
        throw new Error("Failed to generate coding challenge from AI service.");
    }
};

module.exports = {
    generateQuizFromGroq,
    generateCodingFromGroq
};
