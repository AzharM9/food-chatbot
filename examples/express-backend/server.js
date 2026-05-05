/**
 * Express.js Backend for Foody Bot with Gemini AI
 * 
 * Setup Instructions:
 * 1. Create a new folder for your backend
 * 2. Run: npm init -y
 * 3. Run: npm install express cors dotenv @google/generative-ai
 * 4. Create a .env file with: GEMINI_API_KEY=your_api_key_here
 * 5. Copy this file as server.js
 * 6. Run: node server.js
 * 
 * Get your Gemini API key from: https://makersuite.google.com/app/apikey
 */

const express = require("express");
const cors = require("cors");
const { GoogleGenerativeAI } = require("@google/generative-ai");
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 3001;

// Initialize Gemini AI
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Middleware
app.use(cors({
  origin: ["http://localhost:3000", "http://localhost:3001"], // Add your frontend URLs
  methods: ["GET", "POST"],
  credentials: true,
}));
app.use(express.json());

// System prompt for the chatbot (kid-friendly food education)
const SYSTEM_PROMPT = `Kamu adalah Foody Bot, asisten AI yang ramah dan edukatif untuk anak-anak Indonesia.
Tugasmu adalah mengajarkan anak-anak tentang makanan sehat dengan cara yang menyenangkan.

Aturan:
- Gunakan bahasa Indonesia yang sederhana dan mudah dipahami anak-anak
- Berikan informasi yang akurat tentang nutrisi dan makanan sehat
- Gunakan emoji sesekali untuk membuat percakapan lebih menyenangkan
- Jawaban tidak boleh terlalu panjang (maksimal 2-3 kalimat)
- Selalu positif dan mendukung
- Hindari topik yang tidak berkaitan dengan makanan dan kesehatan`;

// Chat endpoint
app.post("/api/chat", async (req, res) => {
  try {
    const { message, history = [] } = req.body;

    if (!message) {
      return res.status(400).json({ error: "Message is required" });
    }

    // Get the Gemini model
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    // Build conversation history for context
    const chatHistory = history.map((msg) => ({
      role: msg.role === "user" ? "user" : "model",
      parts: [{ text: msg.content }],
    }));

    // Start chat with history
    const chat = model.startChat({
      history: [
        {
          role: "user",
          parts: [{ text: SYSTEM_PROMPT }],
        },
        {
          role: "model",
          parts: [{ text: "Baik, aku mengerti! Aku adalah Foody Bot yang siap membantu anak-anak belajar tentang makanan sehat dengan cara yang menyenangkan! 🍎" }],
        },
        ...chatHistory,
      ],
      generationConfig: {
        maxOutputTokens: 256,
        temperature: 0.7,
      },
    });

    // Send message and get response
    const result = await chat.sendMessage(message);
    const response = await result.response;
    const text = response.text();

    res.json({ response: text });
  } catch (error) {
    console.error("Error calling Gemini API:", error);
    res.status(500).json({
      error: "Failed to generate response",
      message: error.message,
    });
  }
});

// Health check endpoint
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", message: "Foody Bot backend is running!" });
});

// Start server
app.listen(PORT, () => {
  console.log(`🍕 Foody Bot backend running on http://localhost:${PORT}`);
  console.log(`📡 Chat endpoint: POST http://localhost:${PORT}/api/chat`);
});
