export type ExchangeRate = {
  id: string
  base_currency: string
  target_currency: string
  // NUMERIC column comes back from pg as a string, not a number
  rate: string
  source: string
  rate_date: string
  fetched_at: string
}

export type createExchangeRateDTO = Pick<
  ExchangeRate,
  "base_currency" | "target_currency" | "rate" | "source" | "rate_date"
>

export type updateExchangeRateDTO = Partial<
  Pick<ExchangeRate, "rate" | "source">
>

export type ExchangeRateFilters = {
  base_currency?: string
  target_currency?: string
  rate_date?: string
}
