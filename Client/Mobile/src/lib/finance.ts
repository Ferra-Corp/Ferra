import type { Billing, ExchangeRate, Task } from "./types"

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

export function formatCurrency(amount: string | number, currency: string) {
  const value = typeof amount === "string" ? Number(amount) : amount

  try {
    return new Intl.NumberFormat(undefined, {
      style: "currency",
      currency,
    }).format(value)
  } catch {
    return `${amount} ${currency}`
  }
}

export function formatDate(value: string) {
  return new Date(value).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  })
}

export function isOverdue(task: Task): boolean {
  if (!task.due_date || task.status === "done") return false
  return new Date(task.due_date) < new Date(new Date().toDateString())
}

export type MonthlyTotals = { label: string; revenue: number; expenditure: number }

// Buckets billing entries into the trailing N calendar months (zero-filled,
// so a quiet month still shows as a flat point rather than a gap).
export function bucketBillingsByMonth(
  billings: Billing[],
  rateMap: Map<string, number>,
  months: number = 6
): MonthlyTotals[] {
  const now = new Date()
  const buckets: MonthlyTotals[] = []
  const keyToIndex = new Map<string, number>()

  for (let i = months - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
    const key = `${d.getFullYear()}-${d.getMonth()}`

    keyToIndex.set(key, buckets.length)
    buckets.push({ label: d.toLocaleDateString(undefined, { month: "short" }), revenue: 0, expenditure: 0 })
  }

  for (const entry of billings) {
    const entryDate = new Date(entry.entry_date)
    const key = `${entryDate.getFullYear()}-${entryDate.getMonth()}`
    const index = keyToIndex.get(key)

    if (index == null) continue

    const converted = convertToReportingCurrency(entry.amount, entry.currency, rateMap)

    if (converted == null) continue

    if (entry.type === "revenue") buckets[index].revenue += converted
    else buckets[index].expenditure += converted
  }

  return buckets
}
