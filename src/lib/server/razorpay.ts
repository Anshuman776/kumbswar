import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";

interface OrderRequest {
  keyId: string;
  keySecret: string;
  amountPaise: number;
  donationId: string;
}

export async function createOrder({ keyId, keySecret, amountPaise, donationId }: OrderRequest): Promise<string> {
  const res = await fetch("https://api.razorpay.com/v1/orders", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Basic ${Buffer.from(`${keyId}:${keySecret}`).toString("base64")}`,
    },
    body: JSON.stringify({ amount: amountPaise, currency: "INR", receipt: donationId, notes: { donation_id: donationId } }),
    signal: AbortSignal.timeout(15_000),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Razorpay order creation failed: HTTP ${res.status}`);
  const order: unknown = await res.json();
  if (!order || typeof order !== "object" || !("id" in order) || typeof order.id !== "string") {
    throw new Error("Razorpay returned an unexpected order");
  }
  return order.id;
}

export function verifyWebhookSignature(rawBody: string, signature: string, secret: string): boolean {
  const expected = createHmac("sha256", secret).update(rawBody).digest();
  const given = Buffer.from(/^[0-9a-f]{64}$/i.test(signature) ? signature : "", "hex");
  return given.length === expected.length && timingSafeEqual(given, expected);
}
