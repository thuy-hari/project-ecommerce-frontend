export const USD_TO_INR_RATE = 85;

const inrWholeFormatter = new Intl.NumberFormat('en-IN', {
  maximumFractionDigits: 0,
});

/** Converts backend catalog base price to Indian Rupees (INR). */
export function toInr(usdPrice: number): number {
  return Math.round((usdPrice || 0) * USD_TO_INR_RATE);
}

/** Formats an amount in Indian numbering format (e.g. 1,35,915) without symbol. */
export function formatInrNumber(usdPrice: number): string {
  return inrWholeFormatter.format(toInr(usdPrice));
}

/** Formats an amount in Indian Rupee notation (e.g. ₹1,35,915). */
export function formatInr(usdPrice: number): string {
  return `₹${formatInrNumber(usdPrice)}`;
}
