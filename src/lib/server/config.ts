import "server-only";

const read = (name: string) => process.env[name]?.trim() || undefined;

export function siteUrl(): string {
  return (read("SITE_URL") ?? "https://kumbhswar365birth.com").replace(/\/+$/, "");
}

export function contactInfo() {
  const phone = read("CONTACT_PHONE");
  const email = read("CONTACT_EMAIL") ?? "donations@kumbhswar365birth.com";
  const website = read("CONTACT_WEBSITE") ?? "kumbhswar365birth.com";
  const map = read("GOOGLE_MAPS_EMBED_URL");
  return {
    // The phone placeholder is plain text until a real number is configured.
    phone: { label: phone ?? "XXXXX XXXXX", href: phone ? `tel:${phone.replace(/[^\d+]/g, "")}` : undefined },
    email: { label: email, href: `mailto:${email}` },
    website: { label: website.replace(/^https?:\/\//, ""), href: `https://${website.replace(/^https?:\/\//, "")}` },
    mapEmbedUrl: map?.startsWith("https://www.google.com/maps/embed") ? map : undefined,
  };
}

export function razorpayConfig() {
  const keyId = read("RAZORPAY_KEY_ID");
  const keySecret = read("RAZORPAY_KEY_SECRET");
  const webhookSecret = read("RAZORPAY_WEBHOOK_SECRET");
  return keyId && keySecret && webhookSecret ? { keyId, keySecret, webhookSecret } : null;
}

export const databaseUrl = () => read("DATABASE_URL");
export const databaseSsl = () => read("DATABASE_SSL") === "require";
export const donationsEnabled = () => Boolean(razorpayConfig() && databaseUrl());
/** 32 random bytes written as 64 hexadecimal characters. */
export function documentKey(): Buffer | null {
  const hex = read("DOCUMENT_ENCRYPTION_KEY");
  return hex && /^[0-9a-f]{64}$/i.test(hex) ? Buffer.from(hex, "hex") : null;
}
export const registrationEnabled = () => Boolean(databaseUrl() && documentKey());
export const adminEmail = () => read("ADMIN_NOTIFICATION_EMAIL");
