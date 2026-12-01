import { NextResponse } from "next/server";
import type { PoolClient } from "pg";
import { z } from "zod";
import { adminEmail, razorpayConfig } from "@/lib/server/config";
import { getPool, queueEmail, transaction } from "@/lib/server/db";
import { readBody } from "@/lib/server/http";
import { verifyWebhookSignature } from "@/lib/server/razorpay";

const eventSchema = z.object({
  event: z.string(),
  payload: z.object({
    payment: z
      .object({
        entity: z.object({
          id: z.string(),
          order_id: z.string().nullish(),
          amount: z.number().int(),
          currency: z.string(),
          status: z.string(),
          amount_refunded: z.number().int().nullish(),
        }),
      })
      .optional(),
  }),
});
type Event = z.infer<typeof eventSchema>;

interface DonationRow {
  id: string;
  amount_paise: number;
  currency: string;
  status: string;
  donor_name: string;
  email: string;
  razorpay_payment_id: string | null;
}

type Payment = NonNullable<Event["payload"]["payment"]>["entity"] & { order_id: string };

async function applyMembership(c: PoolClient, event: string, payment: Payment): Promise<string> {
  // Application first, then payment: the same lock order as order creation, so the two cannot deadlock.
  await c.query("SELECT a.id FROM membership_applications a WHERE a.id = (SELECT application_id FROM membership_payments WHERE razorpay_order_id = $1) FOR UPDATE", [payment.order_id]);
  const { rows } = await c.query<{ id: string; application_id: string; amount_paise: number; currency: string; status: string; razorpay_payment_id: string | null; kind: string; period_months: number | null; name: string; email: string }>(
    `SELECT p.*, a.name, a.email FROM membership_payments p JOIN membership_applications a ON a.id = p.application_id
     WHERE p.razorpay_order_id = $1 FOR UPDATE OF p`,
    [payment.order_id],
  );
  const row = rows[0];
  if (!row) return "ignored: unknown order";
  if (event === "payment.failed") {
    await c.query("UPDATE membership_payments SET status = 'failed' WHERE id = $1 AND status = 'pending'", [row.id]);
    return "failure noted";
  }
  if (event !== "payment.captured" && event !== "order.paid" && event !== "refund.processed") return "ignored: event type";
  if (payment.amount !== row.amount_paise || payment.currency !== row.currency) {
    console.error("[webhook] amount mismatch for membership payment", row.id);
    return "rejected: amount mismatch";
  }
  const settled = row.status === "successful" || row.status === "refunded";
  if (settled && row.razorpay_payment_id !== payment.id) {
    console.error("[webhook] second payment for membership", row.id, payment.id);
    return "needs review: second payment on order";
  }
  const fullyRefunded = (payment.amount_refunded ?? 0) >= payment.amount;
  if (!settled) {
    if (payment.status !== "captured" && !fullyRefunded) return "ignored: not captured";
    await c.query("UPDATE membership_payments SET status = 'successful', razorpay_payment_id = $1, paid_at = now() WHERE id = $2", [payment.id, row.id]);
    if (row.kind === "renewal") {
      // Added to the end of the current period, or from now if it already ended.
      await c.query("UPDATE members SET expires_at = greatest(expires_at, now()) + make_interval(months => $1) WHERE application_id = $2 AND expires_at IS NOT NULL", [row.period_months, row.application_id]);
    }
    if (!fullyRefunded) {
      // A joining payment only moves the application to review; approval stays a human decision.
      await c.query("UPDATE membership_applications SET status = 'under_review' WHERE id = $1 AND status = 'payment_pending'", [row.application_id]);
      const data = { applicationId: row.application_id, name: row.name, amountPaise: row.amount_paise };
      await queueEmail(c, "membership_payment", row.email, data);
      await queueEmail(c, "admin_membership_payment", adminEmail(), data);
    }
  }
  if (event === "refund.processed" && fullyRefunded) {
    const changed = await c.query("UPDATE membership_payments SET status = 'refunded' WHERE id = $1 AND status = 'successful'", [row.id]);
    if (changed.rowCount && row.kind === "renewal") {
      await c.query("UPDATE members SET expires_at = expires_at - make_interval(months => $1) WHERE application_id = $2", [row.period_months, row.application_id]);
    } else if (changed.rowCount) {
      await c.query("UPDATE membership_applications SET status = 'suspended' WHERE id = $1 AND status = 'approved'", [row.application_id]);
    }
    return "refunded";
  }
  return settled ? "already settled" : "paid";
}

async function apply(c: PoolClient, { event, payload }: Event): Promise<string> {
  const payment = payload.payment?.entity;
  if (!payment?.order_id) return "ignored: no order";
  const { rows } = await c.query<DonationRow>("SELECT * FROM donations WHERE razorpay_order_id = $1 FOR UPDATE", [payment.order_id]);
  const donation = rows[0];
  if (!donation) return applyMembership(c, event, { ...payment, order_id: payment.order_id });

  const fullyRefunded = (payment.amount_refunded ?? 0) >= payment.amount;

  if (event === "payment.captured" || event === "order.paid" || event === "refund.processed") {
    if (payment.amount !== donation.amount_paise || payment.currency !== donation.currency) {
      console.error("[webhook] amount mismatch for donation", donation.id);
      return "rejected: amount mismatch";
    }
    const settled = donation.status === "paid" || donation.status === "refunded";
    if (settled && donation.razorpay_payment_id !== payment.id) {
      console.error("[webhook] second payment for donation", donation.id, payment.id);
      return "needs review: second payment on order";
    }
    if (!settled) {
      if (payment.status !== "captured" && !fullyRefunded) return "ignored: not captured";
      const paid = await c.query<{ receipt_no: string }>(
        `UPDATE donations SET status = 'paid', razorpay_payment_id = $1, paid_at = now(), receipt_no = nextval('donation_receipt_seq')
         WHERE id = $2 RETURNING receipt_no`,
        [payment.id, donation.id],
      );
      const data = { donationId: donation.id, name: donation.donor_name, receiptNo: paid.rows[0]?.receipt_no, amountPaise: donation.amount_paise };
      await queueEmail(c, "donation_receipt", donation.email, data);
      await queueEmail(c, "admin_donation_received", adminEmail(), data);
    }
    if (event === "refund.processed" && fullyRefunded) {
      await c.query("UPDATE donations SET status = 'refunded' WHERE id = $1", [donation.id]);
      return "refunded";
    }
    return settled ? "already settled" : "paid";
  }
  if (event === "payment.failed") {
    // A donor can retry on the same order, so failure never overrides a settled donation.
    await c.query("UPDATE donations SET status = 'failed' WHERE id = $1 AND status = 'created'", [donation.id]);
    return "failure noted";
  }
  return "ignored: event type";
}

/** The only place where a donation or membership fee can become paid. */
export async function POST(req: Request) {
  const config = razorpayConfig();
  const pool = getPool();
  if (!config || !pool) return NextResponse.json({ error: "not configured" }, { status: 503 });

  const raw = await readBody(req, 256 * 1024);
  if (raw === null) return NextResponse.json({ error: "too large" }, { status: 413, headers: { Connection: "close" } });
  if (!verifyWebhookSignature(raw, req.headers.get("x-razorpay-signature") ?? "", config.webhookSecret)) {
    return NextResponse.json({ error: "invalid signature" }, { status: 401 });
  }
  const eventId = req.headers.get("x-razorpay-event-id");
  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: "bad json" }, { status: 400 });
  }
  const parsed = eventSchema.safeParse(body);
  if (!eventId || !parsed.success) return NextResponse.json({ error: "bad event" }, { status: 400 });

  try {
    await transaction(pool, async (c) => {
      const claim = await c.query(
        `INSERT INTO payment_webhook_events (event_id, event_type, outcome, payload)
         VALUES ($1, $2, 'processing', $3) ON CONFLICT DO NOTHING`,
        [eventId, parsed.data.event, raw],
      );
      if (!claim.rowCount) return;
      const outcome = await apply(c, parsed.data);
      await c.query("UPDATE payment_webhook_events SET outcome = $1 WHERE event_id = $2", [outcome, eventId]);
    });
  } catch (e) {
    console.error("[webhook] processing failed", e instanceof Error ? e.message : e);
    return NextResponse.json({ error: "processing failed" }, { status: 500 }); // Razorpay will retry.
  }
  return NextResponse.json({ ok: true });
}
