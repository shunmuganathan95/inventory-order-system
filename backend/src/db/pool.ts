import { Pool } from "pg";
import { env } from "../config/env";

export const pool = new Pool({
  connectionString: env.DATABASE_URL,
});

export async function checkDatabase(): Promise<boolean> {
  try {
    await pool.query("SELECT 1");
    return true;
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown database error";
    console.error(`Database health check failed: ${message}`);
    return false;
  }
}
