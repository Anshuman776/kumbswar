import { NextResponse } from "next/server";
import { adminEmail } from "@/lib/server/config";
import { getPool, queueEmail, transaction } from "@/lib/server/db";
import { fail, MESSAGES, parseForm } from "@/lib/server/http";
import { membershipSchema } from "@/lib/server/schemas";

export async function POST(req: Request) {
  const parsed = await parseForm(req, membershipSchema, "membership");
  if ("response" in parsed) return parsed.response;
  const pool = getPool();
  if (!pool) return fail(503, MESSAGES.unavailable);

  const d = parsed.data;
  try {
    await transaction(pool, async (c) => {
      const { rows } = await c.query<{ id: string }>(
        `INSERT INTO membership_applications (name, mobile, email, address, seva_area, message)
         VALUES ($1, $2, $3, $4, $5, $6) RETURNING id`,
        [d.name, d.mobile, d.email, d.address, d.sevaArea, d.message],
      );
      const data = { applicationId: rows[0]?.id, name: d.name };
      await queueEmail(c, "membership_received", d.email, data);
      await queueEmail(c, "admin_membership_received", adminEmail(), data);
    });
  } catch (e) {
    console.error("[membership] save failed", e instanceof Error ? e.message : e);
    return fail(500, MESSAGES.failed);
  }
  return NextResponse.json({ ok: true, message: "आपका सदस्यता आवेदन प्राप्त हो गया है। हम शीघ्र ही आपसे संपर्क करेंगे।" }, { status: 201 });
}
