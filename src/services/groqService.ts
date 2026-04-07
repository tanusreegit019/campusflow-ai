import { useStore } from '../store/useStore';

const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';

export interface ChatMessage {
    role: 'user' | 'assistant' | 'system';
    content: string;
}

export async function sendMessageToGroq(messages: ChatMessage[], mode: string = 'Basic', imageUrl?: string) {
    const apiKey = useStore.getState().settings.groqApiKey?.trim();

    if (!apiKey) {
        throw new Error("Groq API Key is missing. Please set it in Settings.");
    }

    try {
        // Construct System Context
        const user = useStore.getState().user;
        const recentActivities = useStore.getState().activities.slice(0, 10);

        let modeInstructions = "";
        switch (mode) {
            case 'Basic':
                modeInstructions = "RESPONSE STYLE: VERY CONCISE & SIMPLE. Limit response to 2-3 sentences. No technical jargon. No complex formatting. Just the facts in plain English.";
                break;
            case 'Detailed':
                modeInstructions = "RESPONSE STYLE: IN-DEPTH & STRUCTURED. Use Markdown headers, bullet points, and code examples. Explain concepts thoroughly, including 'why' and 'how'. Cover edge cases.";
                break;
            case 'Code':
                modeInstructions = "RESPONSE STYLE: PURE CODE. Provide the solution as a high-quality code block. Minimize text explanation (max 1 sentence). Focus entirely on the implementation details.";
                break;
            case 'Quiz':
                modeInstructions = "RESPONSE STYLE: STRICT JSON ONLY. Output a valid JSON array of objects. Do not include markdown formatting (like ```json), intro text, or outro text. Just the raw JSON array.";
                break;
            case 'Quiz':
                modeInstructions = "RESPONSE STYLE: STRICT JSON ONLY. Output a valid JSON array of objects. Do not include markdown formatting (like ```json), intro text, or outro text. Just the raw JSON array.";
                break;
            case 'TimeTable':
                modeInstructions = `
RESPONSE STYLE: STRICT JSON ONLY. 
Analyze the image of the timetable and extract all class sessions.
Output a valid JSON array of objects with this structure:
[
  {
    "subject": "Course Name",
    "faculty": "Professor Name (or 'TBA')",
    "room": "Room Number (or 'TBA')",
    "day": "Monday" (Full day name),
    "startTime": "HH:MM" (24-hour format),
    "endTime": "HH:MM" (24-hour format),
    "color": "bg-blue-100 border-blue-200 text-blue-700" (Assign distinct colors from the list below to different subjects)
  }
]
Available Color Classes:
- bg-blue-100 border-blue-200 text-blue-700
- bg-green-100 border-green-200 text-green-700
- bg-purple-100 border-purple-200 text-purple-700
- bg-orange-100 border-orange-200 text-orange-700
- bg-red-100 border-red-200 text-red-700
- bg-teal-100 border-teal-200 text-teal-700
- bg-indigo-100 border-indigo-200 text-indigo-700
- bg-pink-100 border-pink-200 text-pink-700

Do not include markdown formatting, intro text, or outro text. Just the raw JSON array.
If a field is missing, infer it reasonably or use "TBA".
`;
                break;
            case 'ProjectIdeas':
                modeInstructions = `
RESPONSE STYLE: STRICT JSON ONLY.
Generate 3-5 academic project ideas based on the user's major, interests, and current timetable.
Output a valid JSON array of objects with this structure:
[
  {
    "title": "Project Title",
    "subject": "Related Course/Subject",
    "description": "Brief description of the project goal and technologies.",
    "difficulty": "Beginner | Intermediate | Advanced",
    "estimatedWeeks": 4
  }
]
Do not include markdown formatting (like \`\`\`json), intro text, or outro text. Just the raw JSON array.
`;
                break;
            case 'CourseSuggestions':
                modeInstructions = `
RESPONSE STYLE: STRICT JSON ONLY.
Generate 5-7 university course suggestions based on the provided Department/Major and optional interests.
Output a valid JSON array of objects with this structure:
[
  {
    "title": "Course Name",
    "code": "CS101",
    "description": "Brief summary of what the course covers.",
    "difficulty": "Beginner | Intermediate | Advanced",
    "prerequisites": "None" (or list of required knowledge),
    "link": "URL to a relevant course page (e.g., Coursera, edX, MIT OCW, or University catalog)"
  }
]
Do not include markdown formatting (like \`\`\`json), intro text, or outro text. Just the raw JSON array.
`;
                break;
            default:
                modeInstructions = "RESPONSE STYLE: Informative and helpful.";
        }

        const systemContext = `
You are CampusFlow AI, a smart study assistant for a university student named ${user.name}.
CONTEXT ABOUT THE USER:
- Major: ${user.role || 'University Student'}
- University: ${user.university}
- Current Semester: ${user.semester}
- Interests: ${user.interests.join(', ')}
- XP: ${user.xp}

CURRENT TIMETABLE (Use this to answer questions about classes):
${JSON.stringify(useStore.getState().timetable.map(c => `${c.day}: ${c.subject} (${c.startTime}-${c.endTime}) at ${c.room}`), null, 2)}

RECENT ACTIONS (User has done these recently, use this to be aware):
${recentActivities.map(a => `- [${new Date(a.timestamp).toLocaleTimeString()}] ${a.type.toUpperCase()}: ${a.title} ${a.score ? `(Score: ${a.score})` : ''}`).join('\n')}

INSTRUCTIONS:
- Be helpful, encouraging, and concise.
- Use the recent actions to personalize your response. If they just failed a quiz, offer help on that topic. If they finished a plan step, congratulate them.
- You can explain topics, summarize notes, or generate quiz questions.
- Format responses in clean Markdown.
- ${modeInstructions}
        `.trim();

        // Check if messages already have system prompt, if not prepend it
        // Note: We always reconstruct system prompt to capture latest mode/context changes
        // So we filter out old system messages if any
        const userMessages = messages.filter(m => m.role !== 'system');

        // If there's an image, the last user message needs to be formatted for vision
        // We assume the image is part of the *current* request (the last message in the list)
        // However, the UI might send it separately. 
        // A better approach for the stateless service: if imageUrl is provided, add it to the LAST user message.

        let finalMessages: any[] = [{ role: 'system', content: systemContext }, ...userMessages];

        let model = 'llama-3.1-8b-instant';

        if (imageUrl || mode === 'TimeTable') {
            // Use 11b or 90b vision model
            model = 'llama-3.2-90b-vision-preview';

            const lastMsgIndex = finalMessages.length - 1;
            const lastMsg = finalMessages[lastMsgIndex];

            // Convert string content to array content for vision
            if (lastMsg.role === 'user' && imageUrl) {
                finalMessages[lastMsgIndex] = {
                    role: 'user',
                    content: [
                        { type: "text", text: lastMsg.content },
                        { type: "image_url", image_url: { url: imageUrl } }
                    ]
                };
            }
        }

        console.log("Groq Request Model:", model);

        const response = await fetch(GROQ_API_URL, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${apiKey}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                model: model,
                messages: finalMessages,
                temperature: 0.7,
                max_tokens: 1024
            })
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            const errorMessage = errorData.error?.message || `HTTP Error ${response.status}: ${response.statusText}`;
            console.error("Groq API Error Detail:", errorData);
            throw new Error(errorMessage);
        }

        const data = await response.json();
        return data.choices[0].message.content;

    } catch (error) {
        console.error("Groq API Error:", error);
        throw error;
    }
}
