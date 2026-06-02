import { Router } from "express";
import { z } from "zod";
import { pool } from "../../db/pool.js";
import { requireAuth } from "../../middleware/auth.js";
import { asyncHandler } from "../../utils/async-handler.js";
import { answerWithContext, createEmbedding } from "../../services/ai.service.js";
import { searchVectors } from "../../services/vector.service.js";

export const chatRouter = Router();

chatRouter.post("/", requireAuth, asyncHandler(async (req, res) => {
  const body = z.object({ message: z.string().min(2), limit: z.number().min(1).max(12).default(6) }).parse(req.body);
  const vector = await createEmbedding(body.message);
  const hits = await searchVectors(req.user!.id, vector, body.limit);
  const ids = hits.map((hit) => hit.payload?.fileId).filter(Boolean);
  const files = ids.length
    ? await pool.query(
      `select f.id, f.original_name, f.category_name, f.extracted_text, s.short_summary
       from files f left join summaries s on s.file_id = f.id
       where f.user_id = $1 and f.id = any($2::uuid[])`,
      [req.user!.id, ids]
    )
    : { rows: [] };
  const contexts = files.rows.map((file) => `${file.original_name} (${file.category_name}): ${file.short_summary}\n${file.extracted_text?.slice(0, 1600) ?? ""}`);
  const answer = await answerWithContext(body.message, contexts);
  const chat = await pool.query(
    `insert into chat_history (user_id, user_message, assistant_message, source_file_ids)
     values ($1,$2,$3,$4) returning *`,
    [req.user!.id, body.message, answer, files.rows.map((file) => file.id)]
  );
  res.json({ answer, sources: files.rows, chat: chat.rows[0] });
}));
