import { NextResponse } from "next/server";
import { z } from "zod";
import { getPool, transaction } from "@/lib/server/db";
import { fail, MESSAGES, parseForm } from "@/lib/server/http";
import { checkPassword, currentMember, hashPassword, newPassword, setSession, startSession } from "@/lib/server/member-auth";
import { hashToken, ownApplication } from "@/lib/server/membership";

const schema = z
  .object({ password: newPassword, repeat: z.string().max(200), current: z.string().max(200).optional(), token: z.string().max(100).optional() })
  .refine((d) => d.password === d.repeat, { path: ["repeat"], message: "दोनों पासवर्ड एक जैसे नहीं हैं" });

/**
 * Sets a password in one of three ways: a one-time link, the current password of a logged-in member,
 * or (first time only) the private cookie of the applicant who was approved.
 */
export async function POST(req: Request) {
  const parsed = await parseForm(req, schema, "password");
  if ("response" in parsed) return parsed.response;
  const pool = getPool();
  if (!pool) return fail(503, MESSAGES.failed);
  const { password, current, token } = parsed.data;
  try {
    const member = token ? null : await currentMember(pool);
    const applicant = token || member ? null : await ownApplication(pool);
    if (member) {
      const { rows } = await pool.query<{ password_hash: string | null }>("SELECT password_hash FROM members WHERE application_id = $1", [member.application_id]);
      if (!(await checkPassword(current ?? "", rows[0]?.password_hash))) return fail(422, MESSAGES.invalid, { current: "वर्तमान पासवर्ड सही नहीं है" });
    }
    const passwordHash = await hashPassword(password);
    const session = await transaction(pool, async (c) => {
      let id = member?.application_id ?? applicant?.id;
      if (token) {
        const { rows } = await c.query<{ application_id: string }>("DELETE FROM password_tokens WHERE token_hash = $1 AND expires_at > now() RETURNING application_id", [hashToken(token)]);
        id = rows[0]?.application_id;
      }
      if (!id) return null;
      const { rowCount } = await c.query(
        `UPDATE members m SET password_hash = $1 FROM membership_applications a
         WHERE a.id = m.application_id AND a.status = 'approved' AND m.application_id = $2 AND ($3 OR m.password_hash IS NULL)`,
        [passwordHash, id, Boolean(token || member)],
      );
      if (!rowCount) return null;
      await c.query("DELETE FROM member_sessions WHERE application_id = $1", [id]);
      await c.query("DELETE FROM password_tokens WHERE application_id = $1", [id]);
      await c.query("INSERT INTO audit_logs (actor, action, entity_id) VALUES ('member', 'password set', $1)", [id]);
      return startSession(c, id);
    });
    if (!session) return fail(403, "यह लिंक मान्य नहीं है या उपयोग हो चुका है। नया लिंक पाने के लिए हमसे संपर्क करें।");
    const res = NextResponse.json({ ok: true, next: "/dashboard", message: "पासवर्ड सहेज लिया गया है।" });
    setSession(res, session);
    return res;
  } catch (e) {
    console.error("[password] failed", e instanceof Error ? e.message : e);
    return fail(500, MESSAGES.failed);
  }
}
