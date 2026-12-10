import { getGeminiClient } from "../config/gemini";

const testGemini = async () => {
  try {
    const ai = await getGeminiClient();

    const response = await ai.interactions.create({
      model: "gemini-3.8-flash",
      input: "Reply with exactly: Gemini connection successful.",
    });

    console.log("Gemini response:", response.output_text);
  } catch (error) {
    console.error("Gemini connection failed:", error);
    process.exitCode = 1;
  }
};

testGemini();