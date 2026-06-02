import { Router } from "express";
import { pool } from "../../db/pool.js";
import { requireAdmin, requireAuth } from "../../middleware/auth.js";
import { asyncHandler } from "../../utils/async-handler.js";

export const adminRouter = Router();
adminRouter.use(requireAuth, requireAdmin);

adminRouter.get("/users", asyncHandler(async (_req, res) => {
  const result = await pool.query(
    `select id, email, name, role, storage_used_bytes, created_at,
      (select count(*) from files where files.user_id = users.id)::int file_count
     from users order by created_at desc limit 200`
  );
  res.json({ users: result.rows });
}));

adminRouter.get("/analytics", asyncHandler(async (_req, res) => {
  const [usage, ai, storage] = await Promise.all([
    pool.query("select count(*)::int users from users"),
    pool.query("select count(*)::int embeddings, coalesce(sum(dimensions),0)::bigint vector_dimensions from embeddings"),
    pool.query("select coalesce(sum(file_size_bytes),0)::bigint bytes, count(*)::int files from files where deleted_at is null")
  ]);
  res.json({ usage: usage.rows[0], ai: ai.rows[0], storage: storage.rows[0] });
}));
