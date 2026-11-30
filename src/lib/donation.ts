export const DONATION_MIN = 10;
export const DONATION_MAX = 500_000;
export const DONATION_PRESETS = [251, 501, 1100, 2100, 5100] as const;

export const formatInr = (n: number) => `₹${n.toLocaleString("en-IN")}`;
