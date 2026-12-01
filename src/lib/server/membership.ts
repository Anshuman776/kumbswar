import "server-only";
import { createHash } from "node:crypto";
import { cookies } from "next/headers";
import type { Pool, PoolClient } from "pg";

export const APPLICATION_COOKIE = "application";
export const hashToken = (token: string) => createHash("sha256").update(token).digest();

export interface Fee { amount_paise: number; period_months: number | null }

/** A null period means lifetime membership. */
export async function currentFee(db: Pool | PoolClient): Promise<Fee | null> {
  const { rows } = await db.query<Fee>("SELECT amount_paise, period_months FROM membership_fees WHERE current");
  return rows[0] ?? null;
}

export interface Application {
  id: string;
  name: string;
  email: string;
  mobile: string;
  status: string;
  amount_paise: number | null;
  period_months: number | null;
  payment_status: string | null;
  can_set_password: boolean;
}

/** The application belonging to this browser's private cookie; nothing can be looked up by id. */
export async function ownApplication(db: Pool): Promise<Application | null> {
  const token = (await cookies()).get(APPLICATION_COOKIE)?.value;
  if (!token) return null;
  const { rows } = await db.query<Application>(
    `SELECT a.id, a.name, a.email, a.mobile, a.status, p.amount_paise, p.period_months, p.status AS payment_status,
            (m.application_id IS NOT NULL AND m.password_hash IS NULL) IS TRUE AS can_set_password
     FROM membership_applications a LEFT JOIN membership_payments p ON p.application_id = a.id AND p.kind = 'joining'
     LEFT JOIN members m ON m.application_id = a.id
     WHERE a.access_token_hash = $1`,
    [hashToken(token)],
  );
  return rows[0] ?? null;
}
