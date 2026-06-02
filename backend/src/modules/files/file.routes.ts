import { Router } from "express";
import multer from "multer";
import { z } from "zod";
import { v4 as uuid } from "uuid";
import { pool } from "../../db/pool.js";
import { requireAuth } from "../../middleware/auth.js";
import { asyncHandler } from "../../utils/async-handler.js";
import { AppError } from "../../middleware/error.js";
import { uploadObject } from "../../services/storage.service.js";
import { extractContent } from "../../services/content-extraction.service.js";
import { classifyMemory, extractMetadata } from "../../services/metadata.service.js";
import { createEmbedding, summarizeText } from "../../services/ai.service.js";
import { upsertMemoryVector } from "../../services/vector.service.js";
import { logActivity } from "../../services/audit.service.js";

export const fileRouter = Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 50 * 1024 * 1024 } });

fileRouter.post("/upload", requireAuth, upload.single("file"), asyncHandler(async (req, res) => {
  if (!req.file) throw new AppError(400, "File is required");
  const userId = req.user!.id;
  const fileId = uuid();
  const key = `${userId}/${fileId}/${req.file.originalname}`;
  const stored = await uploadObject({ key, body: req.file.buffer, contentType: req.file.mimetype });
  const extracted = await extractContent(req.file);
  const text = [req.body.notes, extracted.text, extracted.transcript].filter(Boolean).join("\n\n");
  const category = classifyMemory(text, req.file.mimetype);
  const metadata = extractMetadata(text);
  const summaries = await summarizeText(text);
  const embedding = await createEmbedding([req.file.originalname, category, text, summaries.short].join("\n"));
  const vectorId = uuid();
  const client = await pool.connect();

  await client.query("begin");
  try {
    await client.query(
      `insert into files
       (id, user_id, original_name, mime_type, file_size_bytes, storage_provider, storage_key, storage_url,
        extracted_text, detected_language, category_name, metadata, upload_source, memory_score)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14)`,
      [fileId, userId, req.file.originalname, req.file.mimetype, req.file.size, stored.provider, stored.key, stored.url,
        text, extracted.language, category, metadata, req.body.source ?? "manual", calculateMemoryScore(text, metadata)]
    );
    await client.query(
      `insert into summaries (file_id, user_id, short_summary, medium_summary, detailed_summary)
       values ($1,$2,$3,$4,$5)`,
      [fileId, userId, summaries.short, summaries.medium, summaries.detailed]
    );
    await client.query(
      `insert into embeddings (id, user_id, file_id, provider, model, vector_ref, dimensions)
       values ($1,$2,$3,'qdrant','text-embedding-3-small',$4,$5)`,
      [vectorId, userId, fileId, vectorId, embedding.length]
    );
    await client.query("commit");
  } catch (error) {
    await client.query("rollback");
    throw error;
  } finally {
    client.release();
  }

  await upsertMemoryVector({
    id: vectorId,
    userId,
    fileId,
    vector: embedding,
    payload: { name: req.file.originalname, category, summary: summaries.short }
  });
  await logActivity({ userId, action: "uploaded", entityType: "file", entityId: fileId, metadata: { category } });
  res.status(201).json({ id: fileId, category, metadata, summaries });
}));

fileRouter.get("/", requireAuth, asyncHandler(async (req, res) => {
  const query = z.object({
    type: z.string().optional(),
    category: z.string().optional(),
    tag: z.string().optional(),
    from: z.string().optional(),
    to: z.string().optional(),
    limit: z.coerce.number().min(1).max(100).default(30)
  }).parse(req.query);

  const result = await pool.query(
    `select f.*, s.short_summary
     from files f
     left join summaries s on s.file_id = f.id
     where f.user_id = $1
       and ($2::text is null or f.mime_type ilike $2)
       and ($3::text is null or f.category_name = $3)
       and ($4::timestamptz is null or f.created_at >= $4)
       and ($5::timestamptz is null or f.created_at <= $5)
     order by f.created_at desc
     limit $6`,
    [req.user!.id, query.type ? `%${query.type}%` : null, query.category ?? null, query.from ?? null, query.to ?? null, query.limit]
  );
  res.json({ files: result.rows });
}));

fileRouter.get("/:id", requireAuth, asyncHandler(async (req, res) => {
  const result = await pool.query(
    `select f.*, s.short_summary, s.medium_summary, s.detailed_summary
     from files f left join summaries s on s.file_id = f.id
     where f.id = $1 and f.user_id = $2`,
    [req.params.id, req.user!.id]
  );
  if (!result.rows[0]) throw new AppError(404, "File not found");
  await pool.query("update files set last_accessed_at = now(), access_count = access_count + 1 where id = $1", [req.params.id]);
  res.json({ file: result.rows[0] });
}));

fileRouter.delete("/:id", requireAuth, asyncHandler(async (req, res) => {
  const result = await pool.query("update files set deleted_at = now() where id = $1 and user_id = $2 and deleted_at is null returning id", [req.params.id, req.user!.id]);
  if (!result.rows[0]) throw new AppError(404, "File not found");
  await logActivity({ userId: req.user!.id, action: "deleted", entityType: "file", entityId: req.params.id });
  res.status(204).send();
}));

function calculateMemoryScore(text: string, metadata: Record<string, unknown>) {
  const textScore = Math.min(40, Math.floor(text.length / 250));
  const metadataScore = Object.values(metadata).flat().length * 5;
  return Math.min(100, 35 + textScore + metadataScore);
}
