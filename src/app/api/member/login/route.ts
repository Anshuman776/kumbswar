import { NextResponse } from "next/server";
import { z } from "zod";
import { getPool, transaction } from "@/lib/server/db";
import { fail, MESSAGES, parseForm } from "@/lib/server/http";
import { checkPassword, setSession, startSession } from "@/lib/server/member-auth";

const schema = z.object({ email: z.string("ईमेल लिखें").trim().toLowerCase().min(3, "ईमेल लिखें").max(200), password: z.string("पासवर्ड लिखें").min(1, "पासवर्ड लिखें").max(200) });

export async function POST(req: Request) {
  const parsed = await parseForm(req, schema, "login");
  if ("response" in parsed) return parsed.response;
  const pool = getPool();
  if (!pool) return fail(503, "सदस्य लॉगिन अभी उपलब्ध नहीं है।");
  const { email, password } = parsed.data;
  try {
    await pool.query("DELETE FROM login_failures WHERE at < now() - interval '15 minutes'");
    // Record first, count second: parallel guesses then always see each other, so none slips under the limit.
    const mark = await pool.query<{ id: string }>("INSERT INTO login_failures (email) VALUES ($1) RETURNING id", [email]);
    const count = await pool.query<{ n: number }>("SELECT count(*)::int AS n FROM login_failures WHERE email = $1", [email]);
    if ((count.rows[0]?.n ?? 0) > 10) {
      // Blocked attempts are not kept, so the lock cannot be prolonged forever.
      await pool.query("DELETE FROM login_failures WHERE id = $1", [mark.rows[0]?.id]);
      return fail(429, MESSAGES.tooMany);
    }
    const { rows } = await pool.query<{ application_id: string; password_hash: string | null; status: string }>(
      "SELECT m.application_id, m.password_hash, a.status FROM members m JOIN membership_applications a ON a.id = m.application_id WHERE m.email = $1",
      [email],
    );
    const row = rows[0];
    const matches = await checkPassword(password, row?.password_hash);
    if (!row || !matches || row.status !== "approved") return fail(401, "ईमेल या पासवर्ड सही नहीं है, या यह खाता स्वीकृत सदस्य का नहीं है।");
    const token = await transaction(pool, async (c) => {
      await c.query("DELETE FROM login_failures WHERE email = $1", [email]);
      return startSession(c, row.application_id);
    });
    const res = NextResponse.json({ ok: true, next: "/dashboard" });
    setSession(res, token);
    return res;
  } catch (e) {
    console.error("[login] failed", e instanceof Error ? e.message : e);
    return fail(500, MESSAGES.failed);
  }
}
