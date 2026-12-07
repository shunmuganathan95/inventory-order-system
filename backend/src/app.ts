import cors from "cors";
import express from "express";
import { env } from "./config/env";
import { checkDatabase } from "./db/pool";
import { errorHandler } from "./middleware/errorHandler";
import { notFound } from "./middleware/notFound";

export const app = express();

app.use(cors({ origin: env.CORS_ORIGIN }));
app.use(express.json());

app.get("/api/health", async (_req, res, next) => {
  try {
    const databaseUp = await checkDatabase();
    res.status(databaseUp ? 200 : 503).json({
      status: databaseUp ? "ok" : "degraded",
      database: databaseUp ? "up" : "down",
    });
  } catch (error) {
    next(error);
  }
});

app.use(notFound);
app.use(errorHandler);
