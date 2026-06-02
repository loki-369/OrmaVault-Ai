import { extractTextFromBuffer } from "./ocr.service.js";

export async function extractContent(file: Express.Multer.File) {
  if (file.mimetype.startsWith("image/")) {
    const ocr = await extractTextFromBuffer(file);
    return {
      text: ocr.text,
      language: ocr.language,
      confidence: ocr.confidence,
      transcript: null as string | null
    };
  }

  if (file.mimetype === "text/plain") {
    return {
      text: file.buffer.toString("utf8"),
      language: "unknown",
      confidence: 1,
      transcript: null as string | null
    };
  }

  if (file.mimetype.startsWith("audio/")) {
    return {
      text: "",
      language: "unknown",
      confidence: 0,
      transcript: "Audio transcription is queued. Configure Whisper or another speech-to-text worker for production.",
    };
  }

  return {
    text: "",
    language: "unknown",
    confidence: 0,
    transcript: null as string | null
  };
}
