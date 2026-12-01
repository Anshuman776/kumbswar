import { NextResponse } from "next/server";
import { razorpayConfig } from "@/lib/server/config";
import { getPool, transaction } from "@/lib/server/db";
import { fail, guard, MESSAGES } from "@/lib/server/http";
import { currentMember } from "@/lib/server/member-auth";
import { currentFee } from "@/lib/server/membership";
import { createOrder } from "@/lib/server/razorpay";

/** Opens the single unpaid renewal order. Only the webhook extends a subscription. */
export async function POST(req: Request) {
  const refused = guard(req, "renew");
  if (refused) return refused;
  const pool = getPool();
  const razorpay = razorpayConfig();
  if (!pool || !razorpay) return fail(503, "ऑनलाइन भुगतान अभी उपलब्ध नहीं है। कोई राशि नहीं ली गई है।");
  try {
    const member = await currentMember(pool);
    if (!member) return fail(401, "कृपया पहले लॉगिन करें।");
    if (!member.expires_at) return fail(409, "आजीवन सदस्यता के नवीनीकरण की आवश्यकता नहीं है।");
    return await transaction(pool, async (c) => {
      await c.query("SELECT 1 FROM membership_applications WHERE id = $1 FOR UPDATE", [member.application_id]);
      let payment = (await c.query<{ id: string; amount_paise: number; razorpay_order_id: string | null }>(
        "SELECT * FROM membership_payments WHERE application_id = $1 AND kind = 'renewal' AND status IN ('not_started', 'pending', 'failed')",
        [member.application_id],
      )).rows[0];
      if (!payment) {
        const fee = await currentFee(c);
        if (!fee?.period_months) return fail(503, "नवीनीकरण शुल्क अभी निर्धारित नहीं है। कोई राशि नहीं ली गई है।");
        payment = (await c.query("INSERT INTO membership_payments (application_id, amount_paise, kind, period_months) VALUES ($1, $2, 'renewal', $3) RETURNING *", [member.application_id, fee.amount_paise, fee.period_months])).rows[0]!;
      }
      const orderId = payment!.razorpay_order_id ?? (await createOrder({ ...razorpay, amountPaise: payment!.amount_paise, reference: payment!.id }));
      await c.query("UPDATE membership_payments SET razorpay_order_id = $1, status = 'pending' WHERE id = $2", [orderId, payment!.id]);
      return NextResponse.json({ ok: true, orderId, keyId: razorpay.keyId, amountPaise: payment!.amount_paise, name: member.name, email: member.email, mobile: member.mobile }, { status: 201 });
    });
  } catch (e) {
    console.error("[renew] order failed", e instanceof Error ? e.message : e);
    return fail(502, "भुगतान प्रारंभ नहीं हो सका। कोई राशि नहीं ली गई है। कृपया पुनः प्रयास करें।");
  }
}

/** Whether this member's own renewal order has been confirmed by the webhook. */
export async function GET(req: Request) {
  const pool = getPool();
  if (!pool) return fail(503, MESSAGES.failed);
  try {
    const member = await currentMember(pool);
    if (!member) return fail(401, MESSAGES.failed);
    const { rows } = await pool.query<{ status: string }>("SELECT status FROM membership_payments WHERE application_id = $1 AND kind = 'renewal' AND razorpay_order_id = $2", [member.application_id, new URL(req.url).searchParams.get("order")]);
    return NextResponse.json({ ok: true, status: rows[0]?.status ?? "not_started" }, { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    console.error("[renew] status failed", e instanceof Error ? e.message : e);
    return fail(500, MESSAGES.failed);
  }
}
