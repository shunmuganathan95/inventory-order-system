import request from "supertest";
import { app } from "../../src/app";
import { pool } from "../../src/db/pool";

describe("database schema", () => {
  it("creates the relational tables", async () => {
    const result = await pool.query<{ table_name: string }>(
      `SELECT table_name
       FROM information_schema.tables
       WHERE table_schema = 'public'
         AND table_name = ANY($1::text[])
       ORDER BY table_name`,
      [[
        "categories",
        "inventory",
        "order_items",
        "orders",
        "products",
        "stock_movements",
        "users",
      ]],
    );

    expect(result.rows.map((row) => row.table_name)).toEqual([
      "categories",
      "inventory",
      "order_items",
      "orders",
      "products",
      "stock_movements",
      "users",
    ]);
  });

  it("rolls back a write that would make stock negative", async () => {
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      const category = await client.query<{ id: string }>(
        "INSERT INTO categories (name) VALUES ('Rollback Category') RETURNING id",
      );
      const product = await client.query<{ id: string }>(
        `INSERT INTO products (category_id, sku, name, unit_price)
         VALUES ($1, 'SKU-ROLLBACK', 'Rollback Item', 1.00)
         RETURNING id`,
        [category.rows[0].id],
      );

      await expect(
        client.query(
          "INSERT INTO inventory (product_id, quantity_on_hand) VALUES ($1, -1)",
          [product.rows[0].id],
        ),
      ).rejects.toThrow(/inventory_quantity_check/);

      await client.query("ROLLBACK");
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }

    const leftover = await pool.query("SELECT 1 FROM products WHERE sku = 'SKU-ROLLBACK'");
    expect(leftover.rowCount).toBe(0);
  });
});

describe("GET /api/health", () => {
  it("reports that the API and database are up", async () => {
    const response = await request(app).get("/api/health");

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ status: "ok", database: "up" });
  });

  it("returns 404 for an unknown route", async () => {
    const response = await request(app).get("/api/does-not-exist");

    expect(response.status).toBe(404);
    expect(response.body).toEqual({ error: "Not found" });
  });
});
