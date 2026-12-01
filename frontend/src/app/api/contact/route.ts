import { NextResponse } from "next/server";
import { adminEmail } from "@/lib/server/config";
import { getPool, queueEmail, transaction } from "@/lib/server/db";
import { fail, MESSAGES, parseForm } from "@/lib/server/http";
import { contactSchema } from "@/lib/server/schemas";

export async function POST(req: Request) {
  const parsed = await parseForm(req, contactSchema, "contact");
  if ("response" in parsed) return parsed.response;
  const pool = getPool();
  if (!pool) return fail(503, MESSAGES.unavailable);

  const d = parsed.data;
  try {
    await transaction(pool, async (c) => {
      const { rows } = await c.query<{ id: string }>(
        "INSERT INTO contact_messages (name, mobile, email, message) VALUES ($1, $2, $3, $4) RETURNING id",
        [d.name, d.mobile, d.email, d.message],
      );
      await queueEmail(c, "admin_contact_received", adminEmail(), { messageId: rows[0]?.id, name: d.name });
    });
  } catch (e) {
    console.error("[contact] save failed", e instanceof Error ? e.message : e);
    return fail(500, MESSAGES.failed);
  }
  return NextResponse.json({ ok: true, message: "आपका संदेश प्राप्त हो गया है। धन्यवाद।" }, { status: 201 });
}
