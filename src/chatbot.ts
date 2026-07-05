import { z } from "zod";
import { config } from "./config.js";

export const chatRequestSchema = z.object({
  message: z.string().trim().min(1).max(2000),
  history: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().trim().min(1).max(2000),
      }),
    )
    .max(8)
    .optional()
    .default([]),
});

export type ChatRequest = z.infer<typeof chatRequestSchema>;

export interface ChatResult {
  answer: string;
  model: string;
  provider: "gemini";
  usage?: {
    inputTokens?: number;
    outputTokens?: number;
    totalTokens?: number;
  };
}

interface GeminiResponse {
  candidates?: Array<{
    content?: {
      parts?: Array<{ text?: string }>;
    };
    finishReason?: string;
  }>;
  usageMetadata?: {
    promptTokenCount?: number;
    candidatesTokenCount?: number;
    totalTokenCount?: number;
  };
  error?: {
    message?: string;
  };
}

const systemPrompt = [
  "Bạn là chatbot AI demo cho môn Trí tuệ nhân tạo.",
  "Trả lời bằng tiếng Việt, ngắn gọn, dễ hiểu.",
  "Nếu người dùng hỏi về cách hoạt động, hãy giải thích theo kiểu sinh viên có thể trình bày trên lớp.",
  "Không bịa dữ liệu cá nhân, điểm số, tài khoản hoặc thông tin bí mật.",
].join("\n");

export async function askChatbot(input: ChatRequest): Promise<ChatResult> {
  if (!config.geminiApiKey) {
    throw new Error("Thiếu GEMINI_API_KEY trong file .env.");
  }

  const contents = [
    ...input.history.map((item) => ({
      role: item.role === "assistant" ? "model" : "user",
      parts: [{ text: item.content }],
    })),
    { role: "user", parts: [{ text: input.message }] },
  ];

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${config.geminiModel}:generateContent`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": config.geminiApiKey,
      },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: systemPrompt }],
        },
        contents,
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 600,
        },
      }),
    },
  );

  const data = (await response.json().catch(() => ({}))) as GeminiResponse;

  if (!response.ok) {
    throw new Error(data.error?.message || `Gemini API lỗi HTTP ${response.status}.`);
  }

  const answer = data.candidates
    ?.flatMap((candidate) => candidate.content?.parts ?? [])
    .map((part) => part.text ?? "")
    .join("\n")
    .trim();

  if (!answer) {
    const reason = data.candidates?.[0]?.finishReason;
    throw new Error(reason ? `Gemini không trả text. Lý do: ${reason}.` : "Gemini không trả nội dung.");
  }

  return {
    answer,
    model: config.geminiModel,
    provider: "gemini",
    usage: data.usageMetadata
      ? {
          inputTokens: data.usageMetadata.promptTokenCount,
          outputTokens: data.usageMetadata.candidatesTokenCount,
          totalTokens: data.usageMetadata.totalTokenCount,
        }
      : undefined,
  };
}
