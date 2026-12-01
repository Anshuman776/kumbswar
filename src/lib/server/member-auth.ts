import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { compare, hash } from "bcryptjs";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { NextResponse } from "next/server";
import type { Pool, PoolClient } from "pg";
import { z } from "zod";
import { siteUrl } from "./config";
import { getPool } from "./db";
import { hashToken } from "./membership";

export const SESSION_COOKIE = "member";
const SESSION_DAYS = 14;
const COST = 12;

export const newPassword = z.string("पासवर्ड लिखें").min(10, "पासवर्ड कम से कम 10 अक्षरों का रखें").max(200, "पासवर्ड बहुत लंबा है");

// bcrypt ignores everything after 72 bytes, which Devanagari reaches quickly, so it receives a fixed-length digest.
const digest = (password: string) => createHash("sha256").update(password.normalize("NFC")).digest("base64");
export const hashPassword = (password: string) => hash(digest(password), COST);
let decoy: Promise<string> | undefined;
/** Takes the same time whether or not the account exists. */
export async function checkPassword(password: string, stored: string | null | undefined): Promise<boolean> {
  const target = stored ?? (await (decoy ??= hashPassword(randomBytes(16).toString("hex"))));
  return (await compare(digest(password), target)) && Boolean(stored);
}

export interface Member {
  application_id: string;
  member_no: string;
  email: string;
  name: string;
  mobile: string;
  address: string;
  starts_at: Date;
  expires_at: Date | null;
  active: boolean;
}

export async function startSession(c: PoolClient, applicationId: string): Promise<string> {
  const token = randomBytes(32).toString("base64url");
  await c.query("DELETE FROM member_sessions WHERE expires_at < now()");
  await c.query("INSERT INTO member_sessions (token_hash, application_id, expires_at) VALUES ($1, $2, now() + make_interval(days => $3))", [hashToken(token), applicationId, SESSION_DAYS]);
  return token;
}

export function setSession(res: NextResponse, token: string) {
  res.cookies.set(SESSION_COOKIE, token, { httpOnly: true, sameSite: "lax", secure: siteUrl().startsWith("https:"), path: "/", maxAge: token ? SESSION_DAYS * 24 * 3600 : 0 });
}

/** Re-read on every request: suspension, expiry and logout take effect at once. */
export async function currentMember(db: Pool): Promise<Member | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const { rows } = await db.query<Member>(
    `SELECT m.application_id, m.member_no, m.email, a.name, a.mobile, a.address, m.starts_at, m.expires_at,
            (m.expires_at IS NULL OR m.expires_at > now()) AS active
     FROM member_sessions s JOIN members m USING (application_id) JOIN membership_applications a ON a.id = m.application_id
     WHERE s.token_hash = $1 AND s.expires_at > now() AND a.status = 'approved'`,
    [hashToken(token)],
  );
  return rows[0] ?? null;
}

/** For member pages. An expired subscription can reach only the renewal page. */
export async function requireMember({ allowExpired = false } = {}): Promise<{ member: Member; pool: Pool }> {
  const pool = getPool();
  const member = pool ? await currentMember(pool) : null;
  if (!pool || !member) redirect("/login");
  if (!member.active && !allowExpired) redirect("/dashboard/subscription");
  return { member, pool };
}
