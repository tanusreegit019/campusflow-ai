const { Groq } = require('groq-sdk');

// Ensure Groq API key is available
const groq = process.env.GROQ_API_KEY ? new Groq({ apiKey: process.env.GROQ_API_KEY }) : null;

exports.generateRecommendations = async (req, res) => {
    try {
        const { department } = req.body;

        if (!department) {
            return res.status(400).json({
                success: false,
                message: 'department is required for AI recommendations'
            });
        }

        const validDepartments = ['Computer Science', 'Data Science', 'Arts & Design', 'Business'];
        if (!validDepartments.includes(department)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid department selected'
            });
        }

        if (!groq) {
            return res.status(500).json({
                success: false,
                message: 'AI Service is currently unavailable (Missing API Key)'
            });
        }

        const prompt = `Suggest 6 fundamental and advanced courses for a ${department} student. 
        Return strictly valid JSON array in exactly this format:
        [{ "courseCode": "COMP101", "title": "Introduction to Computers", "level": "Beginner", "description": "A short brief", "provider": "Coursera", "link": "https://coursera.org" }]
        Do not include any other markdown text or conversational wrappers. The array must contain exactly 6 suggestions. Return only the JSON array.`;

        const response = await groq.chat.completions.create({
            messages: [{ role: 'user', content: prompt }],
            model: 'llama-3.3-70b-versatile',
        });

        const replyContent = response.choices[0]?.message?.content || "[]";
        const jsonString = replyContent.replace(/```json\n?|\n?```/g, '').trim();

        let parsedData;
        try {
            parsedData = JSON.parse(jsonString);
        } catch (parseError) {
            console.error('AI JSON Parsing Error:', parseError);
            console.error('Failed String:', jsonString);
            return res.status(500).json({
                success: false,
                message: 'AI generated invalid data. Please try again.'
            });
        }

        if (!Array.isArray(parsedData) || parsedData.length === 0) {
            return res.status(500).json({
                success: false,
                message: 'AI returned an empty or invalid array format. Please try again.'
            });
        }

        res.status(200).json({
            success: true,
            message: 'AI course recommendations generated successfully',
            data: parsedData
        });
    } catch (error) {
        console.error('AI Course Suggestion Error:', error);
        res.status(500).json({
            success: false,
            message: 'Server Error while communicating with AI service'
        });
    }
};
