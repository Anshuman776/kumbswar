/** Normalises an Indian mobile number to 10 digits, or returns null. Accepts Devanagari digits, +91 and a leading 0. */
export function normaliseMobile(input: string): string | null {
  const digits = input
    .replace(/[०-९]/g, (d) => String(d.charCodeAt(0) - 0x0966))
    .replace(/[\s()-]/g, "")
    .replace(/^(\+91|91(?=\d{10}$)|0(?=\d{10}$))/, "");
  return /^[6-9]\d{9}$/.test(digits) ? digits : null;
}
