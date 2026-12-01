export const formatDate = (d: Date) => d.toLocaleDateString("hi-IN", { dateStyle: "long", timeZone: "Asia/Kolkata" });

export function formatPeriod(months: number | null): string {
  if (months === null) return "आजीवन";
  return months % 12 === 0 ? `${months / 12} वर्ष` : `${months} माह`;
}
