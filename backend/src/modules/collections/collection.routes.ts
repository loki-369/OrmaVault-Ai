import { Router } from "express";
import { z } from "zod";
import { pool } from "../../db/pool.js";
import { requireAuth } from "../../middleware/auth.js";
import { asyncHandler } from "../../utils/async-handler.js";

export const collectionRouter = Router();

collectionRouter.use(requireAuth);

collectionRouter.get("/", asyncHandler(async (req, res) => {
  const result = await pool.query("select * from collections where user_id = $1 order by updated_at desc", [req.user!.id]);
  res.json({ collections: result.rows });
}));

collectionRouter.post("/", asyncHandler(async (req, res) => {
  const body = z.object({ name: z.string().min(2), description: z.string().optional(), aiGenerated: z.boolean().default(false) }).parse(req.body);
  const result = await pool.query(
    `insert into collections (user_id, name, description, ai_generated) values ($1,$2,$3,$4) returning *`,
    [req.user!.id, body.name, body.description ?? null, body.aiGenerated]
  );
  res.status(201).json({ collection: result.rows[0] });
}));

collectionRouter.patch("/:id", asyncHandler(async (req, res) => {
  const body = z.object({ name: z.string().min(2).optional(), description: z.string().optional() }).parse(req.body);
  const result = await pool.query(
    `update collections set name = coalesce($1, name), description = coalesce($2, description), updated_at = now()
     where id = $3 and user_id = $4 returning *`,
    [body.name ?? null, body.description ?? null, req.params.id, req.user!.id]
  );
  res.json({ collection: result.rows[0] });
}));

collectionRouter.delete("/:id", asyncHandler(async (req, res) => {
  await pool.query("delete from collections where id = $1 and user_id = $2", [req.params.id, req.user!.id]);
  res.status(204).send();
}));

collectionRouter.post("/:id/files", asyncHandler(async (req, res) => {
  const body = z.object({ fileId: z.string().uuid() }).parse(req.body);
  await pool.query(
    `insert into collection_files (collection_id, file_id)
     select c.id, f.id from collections c
     join files f on f.id = $2 and f.user_id = $3 and f.deleted_at is null
     where c.id = $1 and c.user_id = $3
     on conflict do nothing`,
    [req.params.id, body.fileId, req.user!.id]
  );
  res.status(201).json({ ok: true });
}));
