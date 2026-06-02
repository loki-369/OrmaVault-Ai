import { Router } from "express";
import { z } from "zod";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { pool } from "../../db/pool.js";
import { env } from "../../config/env.js";
import { asyncHandler } from "../../utils/async-handler.js";
import { AppError } from "../../middleware/error.js";
import { requireAuth } from "../../middleware/auth.js";
import { logActivity } from "../../services/audit.service.js";

export const authRouter = Router();

const credentialsSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  name: z.string().min(2).optional()
});

authRouter.post("/register", asyncHandler(async (req, res) => {
  const body = credentialsSchema.parse(req.body);
  const passwordHash = await bcrypt.hash(body.password, 12);
  const user = await pool.query(
    `insert into users (email, password_hash, name, role, auth_provider)
     values ($1, $2, $3, 'user', 'email')
     returning id, email, name, role`,
    [body.email.toLowerCase(), passwordHash, body.name ?? null]
  );
  await logActivity({ userId: user.rows[0].id, action: "registered", entityType: "user" });
  res.status(201).json({ user: user.rows[0], token: signToken(user.rows[0]) });
}));

authRouter.post("/login", asyncHandler(async (req, res) => {
  const body = credentialsSchema.omit({ name: true }).parse(req.body);
  const result = await pool.query("select id, email, name, role, password_hash from users where email = $1", [body.email.toLowerCase()]);
  const user = result.rows[0];
  if (!user || !user.password_hash || !(await bcrypt.compare(body.password, user.password_hash))) {
    throw new AppError(401, "Invalid email or password");
  }
  await logActivity({ userId: user.id, action: "logged_in", entityType: "user" });
  delete user.password_hash;
  res.json({ user, token: signToken(user) });
}));

authRouter.post("/google-login", asyncHandler(async (req, res) => {
  const body = z.object({ email: z.string().email(), name: z.string().optional(), googleId: z.string().min(3) }).parse(req.body);
  const result = await pool.query(
    `insert into users (email, name, google_id, role, auth_provider)
     values ($1, $2, $3, 'user', 'google')
     on conflict (email) do update set google_id = excluded.google_id, name = coalesce(users.name, excluded.name)
     returning id, email, name, role`,
    [body.email.toLowerCase(), body.name ?? null, body.googleId]
  );
  res.json({ user: result.rows[0], token: signToken(result.rows[0]) });
}));

authRouter.post("/forgot-password", asyncHandler(async (req, res) => {
  z.object({ email: z.string().email() }).parse(req.body);
  res.json({ message: "If the account exists, a password reset email will be sent." });
}));

authRouter.get("/me", requireAuth, asyncHandler(async (req, res) => {
  const result = await pool.query("select id, email, name, avatar_url, role, storage_used_bytes, created_at from users where id = $1", [req.user!.id]);
  res.json({ user: result.rows[0] });
}));

function signToken(user: { id: string; email: string; role: "user" | "admin" }) {
  return jwt.sign({ id: user.id, email: user.email, role: user.role }, env.JWT_SECRET, { expiresIn: env.JWT_EXPIRES_IN });
}
