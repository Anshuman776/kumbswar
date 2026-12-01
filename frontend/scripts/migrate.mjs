// Applies database/migrations/*.sql in order, each once, each in a transaction.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import pg from "pg";

if (existsSync(".env.local")) process.loadEnvFile(".env.local");
if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL is not set.");
  process.exit(1);
}
const client = new pg.Client({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_SSL === "require" ? { rejectUnauthorized: true } : false,
});
await client.connect();
try {
  await client.query("SELECT pg_advisory_lock(365108)");
  await client.query("CREATE TABLE IF NOT EXISTS schema_migrations (name text PRIMARY KEY, applied_at timestamptz DEFAULT now())");
  const dir = new URL("../../database/migrations/", import.meta.url);
  for (const name of readdirSync(dir).filter((f) => f.endsWith(".sql")).sort()) {
    const { rowCount } = await client.query("SELECT 1 FROM schema_migrations WHERE name = $1", [name]);
    if (rowCount) continue;
    await client.query("BEGIN");
    try {
      await client.query(readFileSync(new URL(name, dir), "utf8"));
      await client.query("INSERT INTO schema_migrations (name) VALUES ($1)", [name]);
      await client.query("COMMIT");
      console.log("applied", name);
    } catch (e) {
      await client.query("ROLLBACK");
      throw e;
    }
  }
  console.log("Database is up to date.");
} finally {
  await client.end();
}
