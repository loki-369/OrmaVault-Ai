import { Router } from "express";
import { pool } from "../../db/pool.js";
import { requireAuth } from "../../middleware/auth.js";
import { asyncHandler } from "../../utils/async-handler.js";

export const dashboardRouter = Router();

dashboardRouter.get("/", requireAuth, asyncHandler(async (req, res) => {
  const [totals, categories, recent, timeline] = await Promise.all([
    pool.query("select count(*)::int total_files, coalesce(sum(file_size_bytes),0)::bigint storage_used from files where user_id = $1 and deleted_at is null", [req.user!.id]),
    pool.query("select category_name, count(*)::int total from files where user_id = $1 and deleted_at is null group by category_name order by total desc", [req.user!.id]),
    pool.query("select id, original_name, category_name, created_at, memory_score from files where user_id = $1 and deleted_at is null order by created_at desc limit 8", [req.user!.id]),
    pool.query("select date_trunc('month', created_at) month, count(*)::int total from files where user_id = $1 and deleted_at is null group by 1 order by 1 desc limit 12", [req.user!.id])
  ]);

  res.json({
    stats: totals.rows[0],
    categories: categories.rows,
    recentUploads: recent.rows,
    timeline: timeline.rows,
    insights: {
      memoryScoreAverage: recent.rows.length
        ? Math.round(recent.rows.reduce((sum, file) => sum + file.memory_score, 0) / recent.rows.length)
        : 0
    }
  });
}));
