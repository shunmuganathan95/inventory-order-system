import { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";

export class AppError extends Error {
  constructor(
    public statusCode: number,
    message: string,
    public details?: unknown,
  ) {
    super(message);
    this.name = "AppError";
  }
}

function isInvalidJson(err: unknown): boolean {
  if (typeof err !== "object" || err === null) {
    return false;
  }

  const candidate = err as { status?: number; statusCode?: number; type?: string };
  const status = candidate.status ?? candidate.statusCode;
  return status === 400 && (candidate.type === "entity.parse.failed" || err instanceof SyntaxError);
}

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  if (err instanceof ZodError) {
    res.status(400).json({
      error: "Validation failed",
      details: err.flatten(),
    });
    return;
  }

  if (isInvalidJson(err)) {
    res.status(400).json({ error: "Invalid JSON" });
    return;
  }

  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      error: err.message,
      ...(err.details === undefined ? {} : { details: err.details }),
    });
    return;
  }

  console.error(err);
  res.status(500).json({ error: "Internal server error" });
}
