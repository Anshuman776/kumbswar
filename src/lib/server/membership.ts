import "server-only";
import { createHash } from "node:crypto";
import { cookies } from "next/headers";
import type { Pool, PoolClient } from "pg";

export const APPLICATION_COOKIE = "application";
export const hashToken = (token: string) => createHash("sha256").update(token).digest();

export async function currentFee(db: Pool | PoolClient): Promise<number | null> {
  const { rows } = await db.query<{ amount_paise: number }>("SELECT amount_paise FROM membership_fees WHERE current");
  return rows[0]?.amount_paise ?? null;
}

export interface Application {
  id: string;
  name: string;
  email: string;
  mobile: string;
  status: string;
  amount_paise: number | null;
  payment_status: string | null;
}

/** The application belonging to this browser's private cookie; nothing can be looked up by id. */
export async function ownApplication(db: Pool): Promise<Application | null> {
  const token = (await cookies()).get(APPLICATION_COOKIE)?.value;
  if (!token) return null;
  const { rows } = await db.query<Application>(
    `SELECT a.id, a.name, a.email, a.mobile, a.status, p.amount_paise, p.status AS payment_status
     FROM membership_applications a LEFT JOIN membership_payments p ON p.application_id = a.id
     WHERE a.access_token_hash = $1`,
    [hashToken(token)],
  );
  return rows[0] ?? null;
}
