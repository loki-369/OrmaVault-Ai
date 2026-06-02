import { pool } from "../db/pool.js";

export async function logActivity(input: {
  userId?: string;
  action: string;
  entityType: string;
  entityId?: string;
  metadata?: Record<string, unknown>;
}) {
  await pool.query(
    `insert into activity_logs (user_id, action, entity_type, entity_id, metadata)
     values ($1, $2, $3, $4, $5)`,
    [input.userId ?? null, input.action, input.entityType, input.entityId ?? null, input.metadata ?? {}]
  );
}
