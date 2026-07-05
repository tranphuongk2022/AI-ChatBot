import cors from "cors";
import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { ZodError } from "zod";
import { askChatbot, chatRequestSchema } from "./chatbot.js";
import { config } from "./config.js";

const app = express();
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const publicDir = path.resolve(__dirname, "../public");

app.use(cors());
app.use(express.json({ limit: "64kb" }));
app.use(express.static(publicDir));

app.get("/health", (_request, response) => {
  response.json({ ok: true, provider: "gemini", model: config.geminiModel });
});

app.post("/api/chat", async (request, response, next) => {
  try {
    const payload = chatRequestSchema.parse(request.body);
    const result = await askChatbot(payload);
    response.json(result);
  } catch (error) {
    next(error);
  }
});

app.use((error: unknown, _request: express.Request, response: express.Response, _next: express.NextFunction) => {
  if (error instanceof ZodError) {
    response.status(400).json({ message: "Dữ liệu gửi lên không hợp lệ." });
    return;
  }

  response.status(502).json({ message: error instanceof Error ? error.message : "Không gọi được chatbot AI." });
});

app.listen(config.port, () => {
  console.log(`AI Chatbot Demo: http://localhost:${config.port}`);
});
