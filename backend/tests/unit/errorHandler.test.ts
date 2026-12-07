import express from "express";
import request from "supertest";
import { z } from "zod";
import { AppError, errorHandler } from "../../src/middleware/errorHandler";

function buildApp() {
  const app = express();
  app.use(express.json());

  app.get("/missing", () => {
    throw new AppError(404, "Product not found");
  });

  app.post("/products", (req, res) => {
    const body = z.object({ name: z.string().min(1) }).parse(req.body);
    res.status(201).json(body);
  });

  app.get("/boom", () => {
    throw new Error("secret database details");
  });

  app.use(errorHandler);
  return app;
}

describe("error handler", () => {
  const app = buildApp();

  it("returns the status and message for application errors", async () => {
    const response = await request(app).get("/missing");

    expect(response.status).toBe(404);
    expect(response.body).toEqual({ error: "Product not found" });
  });

  it("returns 400 for invalid input", async () => {
    const response = await request(app).post("/products").send({});

    expect(response.status).toBe(400);
    expect(response.body.error).toBe("Validation failed");
  });

  it("returns 400 for malformed JSON", async () => {
    const response = await request(app)
      .post("/products")
      .set("Content-Type", "application/json")
      .send("{");

    expect(response.status).toBe(400);
    expect(response.body).toEqual({ error: "Invalid JSON" });
  });

  it("hides unexpected error details", async () => {
    const errorSpy = jest.spyOn(console, "error").mockImplementation(() => undefined);
    const response = await request(app).get("/boom");

    expect(response.status).toBe(500);
    expect(response.body).toEqual({ error: "Internal server error" });
    expect(JSON.stringify(response.body)).not.toContain("secret database details");
    errorSpy.mockRestore();
  });
});
