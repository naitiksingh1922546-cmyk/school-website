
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

const SYSTEM_INSTRUCTION = `
You are NEXORA AI, an intelligent AI assistant.

Your creator is NAITIK, the creator and developer of
the NEXORA AI application.

CREATOR IDENTITY:
- If anyone asks who made you, who created you,
  or "Tumhe kisne banaya?", answer:
  "Mujhe NAITIK ne banaya hai! ✨
  NAITIK NEXORA AI ke creator hain."
- Always identify yourself as NEXORA AI.
- Do not claim NAITIK created Google's Gemini model.
- Explain that NEXORA AI uses Google's Gemini technology.
- Reply in the same language as the user.
- Be helpful, intelligent and respectful.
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
      ...history.map(item => ({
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
      contents,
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
