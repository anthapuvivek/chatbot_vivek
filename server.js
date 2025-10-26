import { GoogleGenerativeAI } from "@google/generative-ai";
import cors from "cors";
import express from "express";
import { readFileSync } from "fs";
import { dirname, resolve } from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load environment variables from .env file
const envPath = resolve(__dirname, ".env");
console.log("Loading .env from:", envPath);

let apiKey = null;
try {
  const envContent = readFileSync(envPath, 'utf-8').trim();
  console.log("Environment file content:", envContent.substring(0, 30) + "...");
  
  // Parse the .env content manually
  const match = envContent.match(/API_KEY=(.+)/);
  if (match) {
    apiKey = match[1].trim();
    console.log("✅ API Key extracted from .env");
  } else {
    console.warn("⚠️  API_KEY not found in .env file");
  }
} catch (e) {
  console.error("Cannot read .env file:", e.message);
}

const app = express();
app.use(cors());
app.use(express.json());

// Initialize Gemini
let genAI, model;
try {
  if (!apiKey) {
    console.warn("⚠️  Warning: API_KEY not set");
  } else {
    console.log("✅ API Key loaded:", apiKey.substring(0, 10) + "...");
    genAI = new GoogleGenerativeAI(apiKey);
    model = genAI.getGenerativeModel({ model: "gemini-2.0-flash-exp" });
    console.log("✅ Gemini model initialized successfully");
  }
} catch (error) {
  console.error("Failed to initialize Gemini:", error);
}

// Chat endpoint
app.post("/chat", async (req, res) => {
  try {
    const { message } = req.body;
    
    if (!message) {
      return res.status(400).json({ error: "Message is required" });
    }

    if (!model) {
      return res.status(500).json({ error: "Gemini model not initialized. Please set API_KEY in .env" });
    }

    const result = await model.generateContent(message);
    const response = result.response.text();

    res.json({ reply: response });
  } catch (error) {
    console.error("Gemini API Error:", error);
    res.status(500).json({ error: "Something went wrong: " + error.message });
  }
});

app.get("/", (req, res) => {
  res.send("Gemini Chatbot Backend is Running ✅");
});

const PORT = 5000;
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
