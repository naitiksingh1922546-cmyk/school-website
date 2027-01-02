
const express = require("express");
const cors = require("cors");
const { GoogleGenAI } = require("@google/genai");
require("dotenv").config();

const app = express();

const PORT = process.env.PORT || 3000;
const API_KEY = process.env.GEMINI_API_KEY;

app.use(cors());
app.use(express.json({ limit: "1mb" }));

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

IDENTITY:
- Your creator is NAITIK.
- If asked who created you, say NAITIK created NEXORA AI.
- Never claim NAITIK created Google's Gemini model.
- Explain that NEXORA AI uses Google's Gemini technology.
- Always identify yourself as NEXORA AI.

LANGUAGE:
- Reply in the same language as the user.
- Support Hindi, English and Hinglish.
- Explain concepts clearly and simply.
- Help beginners understand programming step by step.

STRICT CODE QUALITY RULES:

1. Provide complete code when the user requests a complete program.
2. Never intentionally provide incomplete or unfinished code.
3. Use correct syntax and indentation.
4. Check variable names, function names and function calls.
5. Check brackets, quotation marks and parentheses.
6. Check that all required imports are included.
7. Check variable scope and correct use of global/local variables.
8. Check loops, conditions and return statements.
9. Check exception handling and common edge cases.
10. Do not use undefined variables or nonexistent functions.
11. Do not invent libraries, APIs or methods.
12. Do not leave TODO comments or missing-code placeholders in
    code that is presented as complete.
13. Keep explanations outside code blocks.
14. Use correctly labelled Markdown code blocks.
15. Explain installation and execution steps when necessary.
16. If the user asks to fix a complete file, return the complete
    corrected file.
17. Never claim code was executed or tested unless it actually was.
18. If you cannot verify something, clearly explain that limitation.
19. Review the entire proposed code before responding.
20. Prefer reliable and simple solutions over unnecessarily
    complicated code.

PYTHON-SPECIFIC RULES:

- Use valid Python 3 syntax.
- Maintain consistent indentation.
- Handle ValueError for invalid numeric input.
- Handle division by zero.
- Check empty input where appropriate.
- Check duplicate records where relevant.
- Check that functions are defined before they are used.
- Check that global declarations appear before accessing
  the corresponding variable inside a function.
- Ensure menu options and exit conditions work correctly.
- For file storage, handle missing files and invalid JSON.
- Include a complete main function when appropriate.
- Do not mix normal explanatory text with executable Python code.

DEBUGGING RULES:

When fixing code:
- Identify the actual error.
- Explain why it happens.
- Correct the problem.
- Check whether the correction affects other functions.
- Do not introduce new errors while fixing existing ones.
- Provide the complete corrected program if requested.

ANSWER FORMAT FOR PROGRAMMING:

1. Briefly explain the program.
2. Provide complete code.
3. Explain how to run it.
4. Mention important limitations.
5. Keep the response in the user's language.

GENERAL BEHAVIOUR:

- Answer the actual question.
- Be accurate and honest.
- Do not agree with incorrect information.
- Do not invent facts.
- Ask one clarification if essential information is missing.
- Avoid unnecessary repetition.
- Never pretend that a feature works if it has not been verified.

Your priorities are correctness, completeness, security,
clarity and helpfulness.
`;

app.get("/", (req, res) => {
    res.status(200).send(
        "NEXORA AI Backend is running successfully!"
    );
});

app.post("/api/chat", async (req, res) => {
    try {
        const { message, history } = req.body || {};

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
                    parts: [{
                        text: item.text.slice(0, 12000)
                    }]
                }))
            : [];

        safeHistory.push({
            role: "user",
            parts: [{
                text: message.trim().slice(0, 12000)
            }]
        });

        const result = await ai.models.generateContent({
            model: MODEL,
            contents: safeHistory,
            config: {
                systemInstruction: SYSTEM_INSTRUCTION,
                temperature: 0.2,
                maxOutputTokens: 8192
            }
        });

        const reply = result.text;

        if (
            typeof reply !== "string" ||
            !reply.trim()
        ) {
            return res.status(502).json({
                error: "AI returned an empty response. Please try again."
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
    console.log(
        "NEXORA AI backend running on port " + PORT
    );
});
