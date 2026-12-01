import { NextResponse } from "next/server";
import { razorpayConfig } from "@/lib/server/config";
import { getPool } from "@/lib/server/db";
import { fail, parseForm } from "@/lib/server/http";
import { createOrder } from "@/lib/server/razorpay";
import { donationSchema } from "@/lib/server/schemas";

/** Records the intent to donate and opens a Razorpay order. It never marks anything as paid. */
export async function POST(req: Request) {
  const parsed = await parseForm(req, donationSchema, "donation");
  if ("response" in parsed) return parsed.response;
  const pool = getPool();
  const razorpay = razorpayConfig();
  if (!pool || !razorpay) return fail(503, "ऑनलाइन सहयोग सुविधा अभी उपलब्ध नहीं है। कोई राशि नहीं ली गई है।");

  const d = parsed.data;
  const amountPaise = d.amount * 100;
  try {
    const { rows } = await pool.query<{ id: string }>(
      `INSERT INTO donations (category, amount_paise, donor_name, mobile, email, message)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING id`,
      [d.category, amountPaise, d.name, d.mobile, d.email, d.message],
    );
    const donationId = rows[0]!.id;
    const orderId = await createOrder({ ...razorpay, amountPaise, reference: donationId });
    await pool.query("UPDATE donations SET razorpay_order_id = $1 WHERE id = $2", [orderId, donationId]);
    return NextResponse.json({ ok: true, donationId, orderId, keyId: razorpay.keyId, amountPaise }, { status: 201 });
  } catch (e) {
    console.error("[donation] order failed", e instanceof Error ? e.message : e);
    return fail(502, "भुगतान प्रारंभ नहीं हो सका। कोई राशि नहीं ली गई है। कृपया पुनः प्रयास करें।");
  }
}
