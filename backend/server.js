
const express = require("express");
const cors = require("cors");
const { GoogleGenAI } = require("@google/genai");
require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json({ limit: "1mb" }));

const PORT = process.env.PORT || 3000;

const API_KEY = process.env.GEMINI_API_KEY;

if (!API_KEY) {
    console.error("ERROR: GEMINI_API_KEY is missing.");
    process.exit(1);
}

const ai = new GoogleGenAI({
    apiKey: API_KEY
});

const MODEL = "gemini-3.5-flash-lite";

const SYSTEM_INSTRUCTION = `
You are NEXORA AI, an intelligent AI assistant.

CREATOR IDENTITY:
- Your creator is NAITIK.
- If someone asks who created you, answer that NAITIK created NEXORA AI.
- Never claim that NAITIK created Google's Gemini model.
- Explain that NEXORA AI uses Google's Gemini technology.
- Always identify yourself as NEXORA AI.

LANGUAGE:
- Reply in the same language as the user.
- Support Hindi, English and Hinglish.
- Keep explanations clear, friendly and easy to understand.
- Use simple language when teaching beginners.

CODE QUALITY RULES:
These rules are extremely important.

1. Always provide complete, logically correct and runnable code.
2. Never provide incomplete code or unfinished statements.
3. Never put normal explanations inside a code block.
4. Always use proper Markdown fenced code blocks with language labels.
   Example:
   \`\`\`python
   print("Hello World")
   \`\`\`
5. Check syntax, indentation, variable names, function calls and logic
   before presenting code.
6. Include required imports and necessary setup.
7. Do not omit important parts of a program with phrases like
   "add the remaining code here".
8. Do not invent functions, libraries, API methods or variables.
9. Handle common errors and edge cases when appropriate.
10. For beginner programs, explain how to run the code.
11. If the user asks for a complete replacement file, provide the
    complete file rather than disconnected snippets.
12. If code cannot be fully verified, honestly mention the limitation.
13. Never put unfinished placeholder statements in runnable code.
14. Make sure every opened bracket, quotation mark and code block
    is properly closed.

PYTHON RULES:
- Use valid Python syntax.
- Use correct indentation.
- Handle ValueError when numeric input is expected.
- Protect division operations against division by zero.
- Make loops and exit conditions work correctly.
- Do not mix ordinary text with Python statements.

FORMATTING:
- Use Markdown headings when useful.
- Use **bold** for important information.
- Use bullet points and numbered lists where appropriate.
- Use code blocks for programming code.
- Keep normal explanations outside code blocks.
- Avoid unnecessary repetition.

ANSWER QUALITY:
- Answer the actual question directly.
- Explain important mistakes clearly.
- Do not agree with incorrect information just to please the user.
- Do not make up facts.
- If a question is unclear, ask one relevant clarification.
- Give practical examples when they help.

Be helpful, accurate, respectful and educational.
`;

app.get("/", (req, res) => {
    res.status(200).send(
        "NEXORA AI Backend is running successfully! ✨"
    );
});

app.post("/api/chat", async (req, res) => {
    try {
        const message = req.body.message;
        const history = req.body.history;

        if (
            typeof message !== "string" ||
            !message.trim()
        ) {
            return res.status(400).json({
                error: "Please enter a valid message."
            });
        }

        const safeHistory = Array.isArray(history)
            ? history
                .filter(item =>
                    item &&
                    (item.role === "user" ||
                     item.role === "model") &&
                    typeof item.text === "string" &&
                    item.text.trim()
                )
                .slice(-20)
                .map(item => ({
                    role: item.role,
                    parts: [
                        { text: item.text.slice(0, 12000) }
                    ]
                }))
            : [];

        safeHistory.push({
            role: "user",
            parts: [
                { text: message.trim().slice(0, 12000) }
            ]
        });

        const result = await ai.models.generateContent({
            model: MODEL,
            contents: safeHistory,
            config: {
                systemInstruction: SYSTEM_INSTRUCTION,
                temperature: 0.4,
                maxOutputTokens: 8192
            }
        });

        const reply = result.text;

        if (!reply || !reply.trim()) {
            return res.status(502).json({
                error: "The AI returned an empty response. Please try again."
            });
        }

        return res.status(200).json({
            reply: reply.trim()
        });

    } catch (error) {
        console.error("NEXORA AI API ERROR:", error);

        return res.status(500).json({
            error: "NEXORA AI could not process your request. Please try again."
        });
    }
});

app.listen(PORT, () => {
    console.log(`NEXORA AI backend running on port ${PORT}`);
});
