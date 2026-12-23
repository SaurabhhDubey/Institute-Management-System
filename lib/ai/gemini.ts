
import "server-only";

import { ChatGoogleGenerativeAI } from "@langchain/google-genai";

export function getGeminiModel() {
  if (!process.env.GOOGLE_API_KEY) {
    throw new Error("Google API key is missing.");
  }

  if (!process.env.GEMINI_MODEL) {
    throw new Error("Gemini model is missing.");
  }

  return new ChatGoogleGenerativeAI({
    apiKey: process.env.GOOGLE_API_KEY,
    model: process.env.GEMINI_MODEL,
    temperature: 0.3,
    maxOutputTokens: 1024,
    maxRetries: 1,
  });
}
