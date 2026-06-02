import OpenAI from "openai";
import { env } from "../config/env.js";

const client = env.OPENAI_API_KEY ? new OpenAI({ apiKey: env.OPENAI_API_KEY }) : null;

export async function createEmbedding(text: string) {
  if (!client) return pseudoEmbedding(text);
  const result = await client.embeddings.create({
    model: env.OPENAI_EMBEDDING_MODEL,
    input: text.slice(0, 24_000)
  });
  return result.data[0].embedding;
}

export async function summarizeText(text: string) {
  if (!text.trim()) return { short: "", medium: "", detailed: "" };
  if (!client) {
    const preview = text.replace(/\s+/g, " ").slice(0, 220);
    return {
      short: preview,
      medium: preview,
      detailed: preview
    };
  }

  const response = await client.chat.completions.create({
    model: env.OPENAI_CHAT_MODEL,
    temperature: 0.2,
    response_format: { type: "json_object" },
    messages: [
      { role: "system", content: "Return JSON with short, medium, detailed summaries for a personal memory document." },
      { role: "user", content: text.slice(0, 18_000) }
    ]
  });
  return JSON.parse(response.choices[0].message.content ?? "{}") as {
    short: string;
    medium: string;
    detailed: string;
  };
}

export async function answerWithContext(question: string, memories: string[]) {
  if (!client) return `I found ${memories.length} related memories. Configure OPENAI_API_KEY for generated answers.`;
  const response = await client.chat.completions.create({
    model: env.OPENAI_CHAT_MODEL,
    temperature: 0.1,
    messages: [
      { role: "system", content: "You are OrmaVault AI. Answer from retrieved memories only. If unsure, say what is missing." },
      { role: "user", content: `Question: ${question}\n\nMemories:\n${memories.join("\n---\n")}` }
    ]
  });
  return response.choices[0].message.content ?? "";
}

function pseudoEmbedding(text: string) {
  const vector = new Array(1536).fill(0);
  for (let i = 0; i < text.length; i += 1) vector[i % vector.length] += text.charCodeAt(i) / 255;
  const norm = Math.sqrt(vector.reduce((sum, value) => sum + value * value, 0)) || 1;
  return vector.map((value) => value / norm);
}
