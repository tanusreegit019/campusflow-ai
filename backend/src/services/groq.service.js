const { Groq } = require('groq-sdk');
const logger = require('../utils/logger');
const { ApiError } = require('../utils/apiError');

// Initialize Groq client
const groq = new Groq({
    apiKey: process.env.GROQ_API_KEY || 'dummy_key_for_build'
});

/**
 * Generate quiz questions based on a topic using Groq API
 * @param {string} topic 
 * @param {number} numQuestions 
 * @returns {Promise<Array>} Array of parsed questions
 */
const generateQuizQuestions = async (topic, numQuestions = 5) => {
    if (!process.env.GROQ_API_KEY) {
        throw new ApiError(500, "Groq API integration not configured (Missing API Key)");
    }

    try {
        const prompt = `Generate exactly ${numQuestions} multiple choice questions about "${topic}".
Format the response ONLY as a JSON array of objects.
Each object must have the following structure exactly:
{
  "content": "Question text here",
  "options": [
    {"text": "Option 1", "isCorrect": false},
    {"text": "Option 2", "isCorrect": true},
    {"text": "Option 3", "isCorrect": false},
    {"text": "Option 4", "isCorrect": false}
  ],
  "explanation": "Brief explanation of why the correct answer is correct.",
  "difficulty": "medium" 
}
Do not include any other text, markdown formatting blocks (like \`\`\`json), or conversational elements. Just output the raw JSON array.
Difficulty can be 'easy', 'medium', or 'hard'.
Ensure exactly one option is correct per question.`;

        const chatCompletion = await groq.chat.completions.create({
            messages: [
                {
                    role: "system",
                    content: "You are a quiz generation assistant that strictly returns valid JSON arrays containing question objects. You never output any narrative text."
                },
                {
                    role: "user",
                    content: prompt
                }
            ],
            model: "llama3-8b-8192", // You can use a different groq model if preferred
            temperature: 0.7,
            max_tokens: 2000,
        });

        const content = chatCompletion.choices[0]?.message?.content || "[]";

        // Sometimes LLMs return markdown blocks despite instructions, attempt to parse carefully
        const jsonStr = content.replace(/```json/gi, '').replace(/```/g, '').trim();

        const parsedQuestions = JSON.parse(jsonStr);

        return parsedQuestions;

    } catch (error) {
        logger.error(`Groq Quiz Generation Error: ${error.message}`, { topic, error });
        if (error instanceof SyntaxError) {
            throw new ApiError(500, "Failed to parse AI response. The generated content was not valid JSON.");
        }
        throw new ApiError(500, "Failed to generate questions via AI service.");
    }
};

module.exports = {
    generateQuizQuestions
};
