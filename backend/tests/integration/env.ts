import path from "path";
import dotenv from "dotenv";
import { TEST_DATABASE_NAME } from "../../src/db/constants";
import { withDatabase } from "../../src/db/connectionString";

dotenv.config({ path: path.resolve(__dirname, "../../.env") });

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error(
    "DATABASE_URL is missing. Copy backend/.env.example to backend/.env and set your PostgreSQL password.",
  );
}

process.env.DATABASE_URL = withDatabase(databaseUrl, TEST_DATABASE_NAME);
process.env.NODE_ENV = "test";

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 16) {
  process.env.JWT_SECRET = "test-only-secret-value";
}
