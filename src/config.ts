import "dotenv/config";

export const config = {
  port: Number(process.env.PORT || 5177),
  geminiApiKey: process.env.GEMINI_API_KEY?.trim() || "",
  geminiModel: process.env.GEMINI_MODEL?.trim() || "gemini-flash-latest",
};
