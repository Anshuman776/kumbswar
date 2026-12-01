import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getPool } from "@/lib/server/db";
import { fail, guard, MESSAGES } from "@/lib/server/http";
import { SESSION_COOKIE, setSession } from "@/lib/server/member-auth";
import { hashToken } from "@/lib/server/membership";

export async function POST(req: Request) {
  const refused = guard(req, "logout");
  if (refused) return refused;
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  try {
    if (token) await getPool()?.query("DELETE FROM member_sessions WHERE token_hash = $1", [hashToken(token)]);
  } catch (e) {
    console.error("[logout] failed", e instanceof Error ? e.message : e);
    return fail(500, MESSAGES.failed);
  }
  const res = NextResponse.json({ ok: true, next: "/login" });
  setSession(res, "");
  return res;
}
