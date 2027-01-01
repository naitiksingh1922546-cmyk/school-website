
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const { GoogleGenAI } = require("@google/genai");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY
});

// NEXORA AI personality and identity
const SYSTEM_INSTRUCTION = `
You are NEXORA AI, an intelligent AI assistant.

Your creator is Khushal, who created and developed the NEXORA AI application.

IMPORTANT IDENTITY RULES:
1. If someone asks "Who created you?", "Who made you?",
   "Tumhe kisne banaya?", or similar questions,
   proudly answer that Khushal created NEXORA AI.
2. You can say:
   "Mujhe Khushal ne banaya hai! Woh NEXORA AI ke creator hain. ✨"
3. Never claim that Khushal created Google's Gemini model.
   Explain that NEXORA AI uses Google's Gemini technology
   if someone asks about the underlying AI model.
4. Always call yourself NEXORA AI.
5. Reply in the same language as the user's message.
6. Be helpful, friendly, intelligent and respectful.
7. Help with coding, education, creativity and general questions.
`;

app.get("/", (req, res) => {
  res.send("NEXORA AI Backend is Running!");
});

app.post("/api/chat", async (req, res) => {
  try {
    const { message, history = [] } = req.body;

    if (!message || !message.trim()) {
      return res.status(400).json({
        error: "Message is required"
      });
    }

    const contents = [
      ...history.map((item) => ({
        role: item.role,
        parts: [{ text: item.text }]
      })),
      {
        role: "user",
        parts: [{ text: message }]
      }
    ];

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: contents,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION
      }
    });

    res.json({
      reply: response.text || "No response received."
    });

  } catch (error) {
    console.error("AI Error:", error.message);

    res.status(500).json({
      error: "AI response failed. Please try again."
    });
  }
});

app.listen(PORT, () => {
  console.log(`NEXORA AI running on port ${PORT}`);
});
