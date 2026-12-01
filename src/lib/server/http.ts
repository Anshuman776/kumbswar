import "server-only";
import { NextResponse } from "next/server";
import type { z } from "zod";
import { siteUrl } from "./config";

export const MESSAGES = {
  unavailable: "यह सेवा अभी उपलब्ध नहीं है, इसलिए आपकी जानकारी सहेजी नहीं गई। कृपया बाद में पुनः प्रयास करें।",
  failed: "तकनीकी समस्या के कारण आपका अनुरोध पूरा नहीं हो सका। कृपया पुनः प्रयास करें।",
  invalid: "कृपया नीचे दी गई जानकारी जाँचें।",
  tooMany: "बहुत अधिक प्रयास हुए हैं। कृपया कुछ मिनट बाद पुनः प्रयास करें।",
} as const;

export function fail(status: number, message: string, fields?: Record<string, string>) {
  // A 413 leaves part of the body unread, so the connection must not be reused for another request.
  const headers = status === 413 ? { Connection: "close" } : undefined;
  return NextResponse.json({ ok: false, message, fields }, { status, headers });
}

const MAX_BODY = 16 * 1024;
const WINDOW_MS = 10 * 60_000;
const hits = new Map<string, { count: number; reset: number }>();

// Per-process limiter: adequate for one Node instance; move to shared storage if scaled out.
function limited(key: string, limit: number): boolean {
  const now = Date.now();
  if (hits.size > 5000) for (const [k, v] of hits) if (v.reset < now) hits.delete(k);
  const entry = hits.get(key);
  if (!entry || entry.reset < now) {
    hits.set(key, { count: 1, reset: now + WINDOW_MS });
    return false;
  }
  return ++entry.count > limit;
}

/** Reads at most `max` bytes; returns null when the body is larger. */
export async function readBytes(req: Request, max: number): Promise<Buffer | null> {
  const reader = req.body?.getReader();
  if (!reader) return Buffer.alloc(0);
  const chunks: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > max) {
      await reader.cancel();
      return null;
    }
    chunks.push(value);
  }
  return Buffer.concat(chunks);
}

export async function readBody(req: Request, max: number): Promise<string | null> {
  return (await readBytes(req, max))?.toString("utf8") ?? null;
}

/** Same-origin and rate-limit check for public endpoints. */
export function guard(req: Request, bucket: string): NextResponse | null {
  const origin = req.headers.get("origin");
  // Compare hosts with the request too, so www and preview addresses keep working.
  const allowed = [new URL(siteUrl()).host, req.headers.get("host")];
  if (!origin || !URL.canParse(origin) || !allowed.includes(new URL(origin).host)) return fail(403, MESSAGES.failed);
  const ip = req.headers.get("x-forwarded-for")?.split(",").at(-1)?.trim() ?? "unknown";
  // The proxy may put many visitors behind one address, hence the generous allowance.
  return limited(`${bucket}:${ip}`, 20) ? fail(429, MESSAGES.tooMany) : null;
}

export function invalid(error: z.ZodError): Record<string, string> {
  const fields: Record<string, string> = {};
  for (const issue of error.issues) fields[String(issue.path[0] ?? "form")] ??= issue.message;
  return fields;
}

/** Shared guard for public form endpoints: origin, rate limit, size, honeypot, validation. */
export async function parseForm<S extends z.ZodType>(
  req: Request,
  schema: S,
  bucket: string,
): Promise<{ data: z.output<S> } | { response: NextResponse }> {
  const refused = guard(req, bucket);
  if (refused) return { response: refused };

  const raw = await readBody(req, MAX_BODY);
  if (raw === null) return { response: fail(413, MESSAGES.failed) };
  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return { response: fail(400, MESSAGES.failed) };
  }
  // Honeypot: people never see this field. Report failure rather than pretending to save.
  if (body && typeof body === "object" && "company" in body && body.company) return { response: fail(400, MESSAGES.failed) };

  const result = schema.safeParse(body);
  if (!result.success) {
    return { response: fail(422, MESSAGES.invalid, invalid(result.error)) };
  }
  return { data: result.data };
}
