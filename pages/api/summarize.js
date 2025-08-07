import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY); // Use .env for key security

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).end("Only POST allowed");

  const { text } = req.body;

  if (!text) return res.status(400).json({ error: "No text provided" });

  try {
    const model = genAI.getGenerativeModel({ model: "gemini-pro" });
    const result = await model.generateContent(text);
    const response = await result.response;
    const summary = response.text();
    res.status(200).json({ summary });
  } catch (error) {
    console.error("Gemini error:", error);
    res.status(500).json({ error: "Failed to summarize" });
  }
}
