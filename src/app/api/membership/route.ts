import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { adminEmail, registrationEnabled, siteUrl } from "@/lib/server/config";
import { getPool, queueEmail, transaction } from "@/lib/server/db";
import { fail, guard, invalid, MESSAGES, readBytes } from "@/lib/server/http";
import { APPLICATION_COOKIE, hashToken } from "@/lib/server/membership";
import { membershipSchema } from "@/lib/server/schemas";
import { encrypt, inspect } from "@/lib/server/vault";
import { CONSENT_VERSION, uploadError, uploads, type UploadKind } from "@/lib/upload";

export async function POST(req: Request) {
  const refused = guard(req, "membership");
  if (refused) return refused;
  const pool = getPool();
  if (!pool || !registrationEnabled()) return fail(503, MESSAGES.unavailable);

  const type = req.headers.get("content-type") ?? "";
  if (!type.startsWith("multipart/form-data")) return fail(415, MESSAGES.failed);
  const raw = await readBytes(req, uploads.photo.max + uploads.identity.max + 64 * 1024);
  if (!raw) return fail(413, "फ़ाइलें बहुत बड़ी हैं। फोटो 2 MB और आधार दस्तावेज़ 3 MB से छोटा रखें।");
  let form: FormData;
  try {
    form = await new Response(new Uint8Array(raw), { headers: { "content-type": type } }).formData();
  } catch {
    return fail(400, MESSAGES.failed);
  }
  if (form.get("company")) return fail(400, MESSAGES.failed);

  const parsed = membershipSchema.safeParse(Object.fromEntries(["name", "mobile", "address", "email"].map((k) => [k, form.get(k) ?? undefined])));
  const fields = parsed.success ? {} : invalid(parsed.error);
  const files: Partial<Record<UploadKind, { mime: string; data: Buffer }>> = {};
  for (const kind of ["photo", "identity"] as const) {
    const file = form.get(kind);
    if (!(file instanceof File)) fields[kind] = "फ़ाइल चुनना आवश्यक है";
    else {
      const problem = uploadError(kind, file);
      const checked = problem ? null : await inspect(Buffer.from(await file.arrayBuffer()), kind);
      if (checked) files[kind] = checked;
      else fields[kind] = problem ?? "यह फ़ाइल मान्य नहीं है या खराब है";
    }
  }
  if (form.get("consent") !== "yes") fields.consent = "आगे बढ़ने के लिए सहमति आवश्यक है";
  const { photo, identity } = files;
  if (!parsed.success || Object.keys(fields).length || !photo || !identity) return fail(422, MESSAGES.invalid, fields);

  const d = parsed.data;
  const token = randomBytes(32).toString("base64url");
  try {
    await transaction(pool, async (c) => {
      await c.query("DELETE FROM identity_documents WHERE delete_after < now()");
      const { rows } = await c.query<{ id: string }>(
        `INSERT INTO membership_applications (name, mobile, email, address, status, access_token_hash, consent_version, consented_at)
         VALUES ($1, $2, $3, $4, 'payment_pending', $5, $6, now()) RETURNING id`,
        [d.name, d.mobile, d.email, d.address, hashToken(token), CONSENT_VERSION],
      );
      const id = rows[0]!.id;
      await c.query("INSERT INTO member_photos (application_id, mime, encrypted) VALUES ($1, $2, $3)", [id, photo.mime, encrypt(photo.data, "photo", id)]);
      await c.query("INSERT INTO identity_documents (application_id, mime, encrypted) VALUES ($1, $2, $3)", [id, identity.mime, encrypt(identity.data, "identity", id)]);
      const data = { applicationId: id, name: d.name };
      await queueEmail(c, "membership_received", d.email, data);
      await queueEmail(c, "admin_membership_received", adminEmail(), data);
    });
  } catch (e) {
    console.error("[membership] save failed", e instanceof Error ? e.message : e);
    return fail(500, MESSAGES.failed);
  }
  const res = NextResponse.json({ ok: true, next: "/register/payment" }, { status: 201 });
  res.cookies.set(APPLICATION_COOKIE, token, { httpOnly: true, sameSite: "lax", secure: siteUrl().startsWith("https:"), path: "/", maxAge: 30 * 24 * 3600 });
  return res;
}
