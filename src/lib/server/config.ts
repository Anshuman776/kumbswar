import "server-only";

const read = (name: string) => process.env[name]?.trim() || undefined;

export function siteUrl(): string {
  return (read("SITE_URL") ?? "https://kumbhswar365birth.com").replace(/\/+$/, "");
}

export function contactInfo() {
  const phone = read("CONTACT_PHONE");
  const email = read("CONTACT_EMAIL");
  const website = read("CONTACT_WEBSITE") ?? "www.kumbheshwarmahadev.org";
  const map = read("GOOGLE_MAPS_EMBED_URL");
  return {
    // Placeholders are shown as text; links exist only once real values are configured.
    phone: { label: phone ?? "XXXXX XXXXX", href: phone ? `tel:${phone.replace(/[^\d+]/g, "")}` : undefined },
    email: { label: email ?? "yourmail@gmail.com", href: email ? `mailto:${email}` : undefined },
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
export const adminEmail = () => read("ADMIN_NOTIFICATION_EMAIL");
