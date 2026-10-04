export type Currency = {
  code: string
  symbol: string
  name: string
  decimal_places: number
  is_active: boolean
  sort_order: number
}

export type createCurrencyDTO = Pick<Currency, "code" | "symbol" | "name"> &
  Partial<Pick<Currency, "decimal_places" | "is_active" | "sort_order">>

export type updateCurrencyDTO = Partial<Omit<createCurrencyDTO, "code">>

export type CurrencyFilters = {
  is_active?: boolean
}
