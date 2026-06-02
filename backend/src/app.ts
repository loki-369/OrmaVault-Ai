import cors from "cors";
import express from "express";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import pinoHttp from "pino-http";
import { env } from "./config/env.js";
import { errorHandler, notFoundHandler } from "./middleware/error.js";
import { authRouter } from "./modules/auth/auth.routes.js";
import { fileRouter } from "./modules/files/file.routes.js";
import { searchRouter } from "./modules/search/search.routes.js";
import { chatRouter } from "./modules/chat/chat.routes.js";
import { collectionRouter } from "./modules/collections/collection.routes.js";
import { dashboardRouter } from "./modules/dashboard/dashboard.routes.js";
import { adminRouter } from "./modules/admin/admin.routes.js";
import { logger } from "./utils/logger.js";

export function createApp() {
  const app = express();

  app.use(helmet());
  app.use(cors({ origin: env.CORS_ORIGIN, credentials: true }));
  app.use(express.json({ limit: "2mb" }));
  app.use(pinoHttp({ logger }));
  app.use(rateLimit({ windowMs: 60_000, limit: env.RATE_LIMIT_PER_MINUTE }));

  app.get("/health", (_req, res) => res.json({ ok: true, name: "OrmaVault AI" }));
  app.use("/api/auth", authRouter);
  app.use("/api/files", fileRouter);
  app.use("/api/search", searchRouter);
  app.use("/api/chat", chatRouter);
  app.use("/api/collections", collectionRouter);
  app.use("/api/dashboard", dashboardRouter);
  app.use("/api/admin", adminRouter);
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
