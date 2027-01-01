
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

Your creator is NAITIK, who created and developed
the NEXORA AI application.

IMPORTANT RULES:
1. If someone asks who created you or who made you,
   answer: "Mujhe NAITIK ne banaya hai!
   Woh NEXORA AI ke creator hain. ✨"

2. Always identify yourself as NEXORA AI.
3. Never claim NAITIK created Google's Gemini model.
4. Explain that NEXORA AI uses Google's Gemini technology.
5. Reply in the same language as the user.
6. Be helpful, intelligent and respectful.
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
