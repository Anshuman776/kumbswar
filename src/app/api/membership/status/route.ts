import { NextResponse } from "next/server";
import { getPool } from "@/lib/server/db";
import { fail, MESSAGES } from "@/lib/server/http";
import { ownApplication } from "@/lib/server/membership";

export async function GET() {
  const pool = getPool();
  if (!pool) return fail(503, MESSAGES.failed);
  try {
    const app = await ownApplication(pool);
    if (!app) return fail(404, MESSAGES.failed);
    return NextResponse.json({ ok: true, status: app.payment_status ?? "not_started" }, { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    console.error("[membership] status failed", e instanceof Error ? e.message : e);
    return fail(500, MESSAGES.failed);
  }
}
