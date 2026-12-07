import { Pool } from "pg";
import { env } from "../config/env";
import { TEST_DATABASE_NAME } from "./constants";
import { databaseName, withDatabase } from "./connectionString";
import { ensureDatabase } from "./ensureDatabase";
import { runMigrations } from "./migrate";
import { runSeed } from "./seed";

async function migrateDatabase(connectionString: string): Promise<void> {
  const db = new Pool({ connectionString });
  try {
    await runMigrations(db);
  } finally {
    await db.end();
  }
}

async function seedDatabase(connectionString: string): Promise<void> {
  const db = new Pool({ connectionString });
  try {
    await runSeed(db);
  } finally {
    await db.end();
  }
}

async function main(): Promise<void> {
  const devDatabase = databaseName(env.DATABASE_URL);
  const devUrl = env.DATABASE_URL;
  const testUrl = withDatabase(devUrl, TEST_DATABASE_NAME);

  await ensureDatabase(devUrl, devDatabase);
  await ensureDatabase(devUrl, TEST_DATABASE_NAME);
  await migrateDatabase(devUrl);
  await seedDatabase(devUrl);
  await migrateDatabase(testUrl);
  console.log("Development database migrated and seeded");
  console.log("Test database migrated");
}

if (require.main === module) {
  main().catch((error: unknown) => {
    console.error(error);
    process.exit(1);
  });
}
