import { NextResponse } from "next/server";
import { razorpayConfig } from "@/lib/server/config";
import { getPool, transaction } from "@/lib/server/db";
import { fail, guard } from "@/lib/server/http";
import { currentFee, ownApplication } from "@/lib/server/membership";
import { createOrder } from "@/lib/server/razorpay";

/** Opens, or reopens, the single Razorpay order for this browser's application. It never marks anything as paid. */
export async function POST(req: Request) {
  const refused = guard(req, "membership-order");
  if (refused) return refused;
  const pool = getPool();
  const razorpay = razorpayConfig();
  if (!pool || !razorpay) return fail(503, "ऑनलाइन भुगतान अभी उपलब्ध नहीं है। कोई राशि नहीं ली गई है।");
  try {
    const own = await ownApplication(pool);
    if (!own) return fail(401, "आपका आवेदन नहीं मिला। कृपया हमसे संपर्क करें।");
    return await transaction(pool, async (c) => {
      const app = await c.query<{ status: string }>("SELECT status FROM membership_applications WHERE id = $1 FOR UPDATE", [own.id]);
      const existing = (await c.query<{ id: string; amount_paise: number; status: string; razorpay_order_id: string | null }>("SELECT * FROM membership_payments WHERE application_id = $1 AND kind = 'joining'", [own.id])).rows[0];
      if (app.rows[0]?.status !== "payment_pending" || (existing && !["not_started", "pending", "failed"].includes(existing.status))) {
        return fail(409, "इस आवेदन के लिए भुगतान की आवश्यकता नहीं है।");
      }
      let payment = existing;
      if (!payment) {
        const fee = await currentFee(c);
        if (fee === null) return fail(503, "सदस्यता शुल्क अभी निर्धारित नहीं है। कोई राशि नहीं ली गई है।");
        payment = (await c.query("INSERT INTO membership_payments (application_id, amount_paise, period_months) VALUES ($1, $2, $3) RETURNING *", [own.id, fee.amount_paise, fee.period_months])).rows[0]!;
      }
      const orderId = payment!.razorpay_order_id ?? (await createOrder({ ...razorpay, amountPaise: payment!.amount_paise, reference: payment!.id }));
      await c.query("UPDATE membership_payments SET razorpay_order_id = $1, status = 'pending' WHERE id = $2", [orderId, payment!.id]);
      return NextResponse.json({ ok: true, orderId, keyId: razorpay.keyId, amountPaise: payment!.amount_paise, name: own.name, email: own.email, mobile: own.mobile }, { status: 201 });
    });
  } catch (e) {
    console.error("[membership] order failed", e instanceof Error ? e.message : e);
    return fail(502, "भुगतान प्रारंभ नहीं हो सका। कोई राशि नहीं ली गई है। कृपया पुनः प्रयास करें।");
  }
}
