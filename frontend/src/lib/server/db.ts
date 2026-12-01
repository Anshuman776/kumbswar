import "server-only";
import { Pool, type PoolClient } from "pg";
import { databaseSsl, databaseUrl } from "./config";

const globalForDb = globalThis as unknown as { pgPool?: Pool };

/** Returns null when no database is configured, so callers must handle that case. */
export function getPool(): Pool | null {
  const connectionString = databaseUrl();
  if (!connectionString) return null;
  if (!globalForDb.pgPool) {
    globalForDb.pgPool = new Pool({
      connectionString,
      max: 5,
      connectionTimeoutMillis: 8000,
      ssl: databaseSsl() ? { rejectUnauthorized: true } : false,
    });
    globalForDb.pgPool.on("error", (e) => console.error("[db] idle client error", e.message));
  }
  return globalForDb.pgPool;
}

export async function transaction<T>(pool: Pool, fn: (c: PoolClient) => Promise<T>): Promise<T> {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const result = await fn(client);
    await client.query("COMMIT");
    return result;
  } catch (e) {
    await client.query("ROLLBACK").catch(() => {});
    throw e;
  } finally {
    client.release();
  }
}

export async function queueEmail(c: PoolClient, template: string, recipient: string | undefined, data: object) {
  if (!recipient) return;
  await c.query("INSERT INTO email_outbox (template, recipient, data) VALUES ($1, $2, $3)", [template, recipient, JSON.stringify(data)]);
}
