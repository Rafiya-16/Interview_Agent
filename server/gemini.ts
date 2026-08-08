import { GoogleGenAI } from "@google/genai";

let genAIInstance: GoogleGenAI | null = null;

export function getGeminiClient(): GoogleGenAI | null {
  if (!genAIInstance) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey) {
      genAIInstance = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });
    }
  }
  return genAIInstance;
}

export const MODEL_NAME = "gemini-3.6-flash";

/**
 * Safely calls Gemini models with automatic model fallback and graceful error catching.
 */
export async function safeGenerateContent(params: {
  contents: any;
  config?: any;
}): Promise<{ text?: string } | null> {
  const gemini = getGeminiClient();
  if (!gemini) return null;

  const modelsToTry = [
    MODEL_NAME,              // "gemini-3.6-flash"
    "gemini-flash-latest",   // Fallback model 1
    "gemini-3.1-flash-lite", // Fallback model 2
  ];

  for (const model of modelsToTry) {
    try {
      const response = await gemini.models.generateContent({
        ...params,
        model,
      });

      if (response && response.text) {
        return response;
      }
    } catch (error: any) {
      const status = error?.status || error?.code || "Unknown";
      console.warn(`[Gemini API] Call with model '${model}' failed (${status}). Trying fallback model if available...`);
    }
  }

  return null;
}
