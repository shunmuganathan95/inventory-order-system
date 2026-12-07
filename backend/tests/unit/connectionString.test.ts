import {
  assertIdentifier,
  databaseName,
  withDatabase,
} from "../../src/db/connectionString";

describe("connection strings", () => {
  it("replaces only the database name", () => {
    const next = withDatabase(
      "postgresql://postgres:p%40ss@localhost:5432/inventory_orders",
      "inventory_orders_test",
    );
    const url = new URL(next);

    expect(url.pathname).toBe("/inventory_orders_test");
    expect(url.username).toBe("postgres");
    expect(decodeURIComponent(url.password)).toBe("p@ss");
    expect(url.hostname).toBe("localhost");
  });

  it("reads the database name", () => {
    expect(
      databaseName("postgresql://postgres:secret@localhost:5432/inventory_orders"),
    ).toBe("inventory_orders");
  });

  it("rejects identifiers that are not safe to interpolate", () => {
    expect(() => assertIdentifier("inventory;drop")).toThrow(/Invalid database identifier/);
    expect(() => withDatabase("postgresql://postgres@localhost/app", "bad-name")).toThrow(
      /Invalid database identifier/,
    );
  });
});
