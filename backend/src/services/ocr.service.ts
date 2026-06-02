import { createWorker } from "tesseract.js";

export async function extractTextFromBuffer(file: Express.Multer.File) {
  if (!file.mimetype.startsWith("image/")) {
    return { text: "", language: "unknown", confidence: 0 };
  }

  const worker = await createWorker("eng");
  try {
    const result = await worker.recognize(file.buffer);
    return {
      text: result.data.text,
      language: "eng",
      confidence: result.data.confidence
    };
  } finally {
    await worker.terminate();
  }
}
