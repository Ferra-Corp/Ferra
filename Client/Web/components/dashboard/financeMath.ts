import type { ExchangeRate } from "@/_lib/Types/exchange-rate.types"

export const REPORTING_CURRENCY = "KES"

// Exchange rates accumulate one row per (base, target, rate_date) — the backend
// returns the full history ordered rate_date DESC, so the first match per
// currency pair encountered here is always the latest one.
export function buildRateMap(exchangeRates: ExchangeRate[]): Map<string, number> {
  const map = new Map<string, number>()

  for (const rate of exchangeRates) {
    if (rate.target_currency !== REPORTING_CURRENCY) continue
    if (!map.has(rate.base_currency)) map.set(rate.base_currency, Number(rate.rate))
  }

  return map
}

// Returns null (rather than throwing or silently returning 0) when no rate is
// available for a currency, so callers can decide how to surface the gap
// instead of quietly under-reporting a total.
export function convertToReportingCurrency(
  amount: string | number,
  currency: string,
  rateMap: Map<string, number>
): number | null {
  const value = typeof amount === "string" ? Number(amount) : amount

  if (currency === REPORTING_CURRENCY) return value

  const rate = rateMap.get(currency)

  return rate == null ? null : value * rate
}
