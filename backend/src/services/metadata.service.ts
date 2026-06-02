const categoryRules: Array<[string, RegExp]> = [
  ["Certificates", /certificate|marksheet|degree|school|college|standard/i],
  ["Bills", /bill|invoice|electricity|water|gas|amount due/i],
  ["Receipts", /receipt|paid|transaction/i],
  ["Tickets", /ticket|train|railway|flight|pnr|boarding/i],
  ["Medical Documents", /hospital|doctor|prescription|medical|clinic/i],
  ["Educational Documents", /course|internship|offer letter|education/i],
  ["Voice Notes", /transcript|voice note|recording/i],
  ["Links", /^https?:\/\//i]
];

export function classifyMemory(text: string, mimeType: string) {
  if (mimeType.startsWith("image/")) return "Photos";
  if (mimeType.startsWith("audio/")) return "Voice Notes";
  const match = categoryRules.find(([, pattern]) => pattern.test(text));
  return match?.[0] ?? "Others";
}

export function extractMetadata(text: string) {
  const dates = Array.from(text.matchAll(/\b(?:\d{1,2}[/-]\d{1,2}[/-]\d{2,4}|\d{4})\b/g)).map((m) => m[0]);
  const emails = Array.from(text.matchAll(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi)).map((m) => m[0]);
  const phones = Array.from(text.matchAll(/(?:\+?\d[\d\s-]{8,}\d)/g)).map((m) => m[0]);
  const organizations = Array.from(text.matchAll(/\b[A-Z][A-Za-z&.\s]{3,}(?:Ltd|LLP|University|School|College|Railways|Bank)\b/g)).map((m) => m[0]);
  return { dates, emails, phones, organizations };
}
