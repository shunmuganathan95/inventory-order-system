import { Pool } from "pg";
import { env } from "../config/env";
import { TEST_DATABASE_NAME } from "./constants";
import { withDatabase } from "./connectionString";
import { ensureDatabase } from "./ensureDatabase";
import { runMigrations } from "./migrate";

async function main(): Promise<void> {
  const testUrl = withDatabase(env.DATABASE_URL, TEST_DATABASE_NAME);
  await ensureDatabase(env.DATABASE_URL, TEST_DATABASE_NAME);
  const db = new Pool({ connectionString: testUrl });
  try {
    await runMigrations(db);
  } finally {
    await db.end();
  }
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
