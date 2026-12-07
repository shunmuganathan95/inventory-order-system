import fs from "fs";
import path from "path";

const sql = fs.readFileSync(
  path.resolve(__dirname, "../../src/db/migrations/001_init.sql"),
  "utf8",
);

describe("initial schema", () => {
  it.each([
    "users",
    "categories",
    "products",
    "inventory",
    "stock_movements",
    "orders",
    "order_items",
  ])("creates the %s table", (table) => {
    expect(sql).toMatch(new RegExp(`CREATE TABLE ${table} \\(`));
  });

  it("guards stock, prices, and order line totals", () => {
    expect(sql).toContain("CONSTRAINT inventory_quantity_check CHECK (quantity_on_hand >= 0)");
    expect(sql).toContain("CONSTRAINT products_sku_unique UNIQUE (sku)");
    expect(sql).toContain("CONSTRAINT users_email_unique UNIQUE (email)");
    expect(sql).toContain("CONSTRAINT order_items_line_total_check CHECK (line_total = quantity * unit_price)");
    expect(sql).toContain("CONSTRAINT stock_movements_math_check");
  });

  it("relates products, stock, and orders with foreign keys", () => {
    expect(sql).toContain("REFERENCES categories (id)");
    expect(sql).toContain("REFERENCES products (id)");
    expect(sql).toContain("REFERENCES orders (id)");
    expect(sql).toContain("REFERENCES users (id)");
  });

  it("exposes low stock through a join", () => {
    expect(sql).toContain("CREATE VIEW low_stock_products");
    expect(sql).toContain("JOIN inventory i ON i.product_id = p.id");
    expect(sql).toContain("i.quantity_on_hand <= p.reorder_level");
  });
});
