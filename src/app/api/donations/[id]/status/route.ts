import { NextResponse } from "next/server";
import { z } from "zod";
import { getPool } from "@/lib/server/db";
import { fail, MESSAGES } from "@/lib/server/http";

/** Returns only the status and receipt number; the unguessable id is the capability. */
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) return fail(404, MESSAGES.failed);
  const pool = getPool();
  if (!pool) return fail(503, MESSAGES.failed);
  try {
    const { rows } = await pool.query<{ status: string; receipt_no: string | null }>(
      "SELECT status, receipt_no FROM donations WHERE id = $1",
      [id],
    );
    const row = rows[0];
    if (!row) return fail(404, MESSAGES.failed);
    return NextResponse.json({ ok: true, status: row.status, receiptNo: row.receipt_no }, { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    console.error("[donation] status failed", e instanceof Error ? e.message : e);
    return fail(500, MESSAGES.failed);
  }
}
