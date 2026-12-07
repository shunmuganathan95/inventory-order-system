import { Client } from "pg";
import { assertIdentifier, withDatabase } from "./connectionString";

export async function ensureDatabase(
  connectionString: string,
  database: string,
): Promise<void> {
  const safeName = assertIdentifier(database);
  const admin = new Client({
    connectionString: withDatabase(connectionString, "postgres"),
  });

  await admin.connect();
  try {
    const existing = await admin.query(
      "SELECT 1 FROM pg_database WHERE datname = $1",
      [safeName],
    );
    if (existing.rowCount === 0) {
      await admin.query(`CREATE DATABASE ${safeName}`);
      console.log(`Created database ${safeName}`);
      return;
    }
    console.log(`Database ${safeName} already exists`);
  } finally {
    await admin.end();
  }
}
