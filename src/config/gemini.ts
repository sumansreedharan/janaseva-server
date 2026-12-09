import "dotenv/config";

const apiKey = process.env.GEMINI_API_KEY;

if (!apiKey) {
  throw new Error("GEMINI_API_KEY is not configured");
}

export const getGeminiClient = async () => {
  const { GoogleGenAI } = await import("@google/genai");

  return new GoogleGenAI({
    apiKey,
  });
};