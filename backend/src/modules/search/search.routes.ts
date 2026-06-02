import { Router } from "express";
import { z } from "zod";
import { pool } from "../../db/pool.js";
import { requireAuth } from "../../middleware/auth.js";
import { asyncHandler } from "../../utils/async-handler.js";
import { createEmbedding } from "../../services/ai.service.js";
import { searchVectors } from "../../services/vector.service.js";

export const searchRouter = Router();

searchRouter.post("/", requireAuth, asyncHandler(async (req, res) => {
  const body = z.object({ query: z.string().min(2), limit: z.number().min(1).max(30).default(10) }).parse(req.body);
  const vector = await createEmbedding(body.query);
  const hits = await searchVectors(req.user!.id, vector, body.limit);
  const ids = hits.map((hit) => hit.payload?.fileId).filter(Boolean);
  const files = ids.length
    ? await pool.query(
      `select f.*, s.short_summary from files f left join summaries s on s.file_id = f.id
       where f.user_id = $1 and f.id = any($2::uuid[])`,
      [req.user!.id, ids]
    )
    : { rows: [] };

  await pool.query("insert into search_history (user_id, query, result_count) values ($1,$2,$3)", [req.user!.id, body.query, files.rows.length]);
  const byId = new Map(files.rows.map((file) => [file.id, file]));
  res.json({ results: hits.map((hit) => ({ score: hit.score, file: byId.get(hit.payload?.fileId) })).filter((item) => item.file) });
}));
