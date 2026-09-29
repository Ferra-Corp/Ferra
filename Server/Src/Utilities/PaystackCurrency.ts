// Currencies Paystack itself can process directly, per our account's supported channels.
export const PAYSTACK_NATIVE_CURRENCIES = new Set([
  "NGN",
  "USD",
  "KES",
  "GHS",
  "ZAR",
]);

// Standard ISO 4217 codes for African currencies (includes the native ones above).
export const AFRICAN_CURRENCIES = new Set([
  "NGN",
  "GHS",
  "ZAR",
  "KES",
  "EGP",
  "MAD",
  "DZD",
  "TND",
  "LYD",
  "SDG",
  "SSP",
  "ETB",
  "ERN",
  "DJF",
  "SOS",
  "UGX",
  "TZS",
  "RWF",
  "BIF",
  "MWK",
  "ZMW",
  "MZN",
  "AOA",
  "NAD",
  "BWP",
  "SZL",
  "LSL",
  "MUR",
  "SCR",
  "MGA",
  "KMF",
  "XOF",
  "XAF",
  "GMD",
  "GNF",
  "LRD",
  "SLE",
  "CVE",
  "STN",
]);

// Any currency Paystack can't process directly needs converting first: African
// currencies convert to KES, everything else converts to USD.
export function resolvePaystackCurrency(code: string): string {
  const normalized = code.toUpperCase();

  if (PAYSTACK_NATIVE_CURRENCIES.has(normalized)) return normalized;

  return AFRICAN_CURRENCIES.has(normalized) ? "KES" : "USD";
}
