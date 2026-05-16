import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

export function getGeminiModel(modelId = "gemini-2.5-flash") {
  return genAI.getGenerativeModel({ model: modelId });
}

export function getGeminiFlash() {
  return genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
}
