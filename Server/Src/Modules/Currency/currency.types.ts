export type Currency = {
  code: string;
  symbol: string;
  name: string;
  decimal_places: number;
  is_active: boolean;
  sort_order: number;
};

export type createCurrencyDTO = Pick<Currency, "code" | "symbol" | "name"> &
  Partial<Pick<Currency, "decimal_places" | "is_active" | "sort_order">>;
export type updateCurrencyDTO = Partial<Omit<createCurrencyDTO, "code">>;

export type CurrencyFilters = {
  is_active?: boolean;
};

export interface CurrencyRepository {
  createCurrency: (details: createCurrencyDTO) => Promise<Currency>;
  editCurrency: (
    code: string,
    details: updateCurrencyDTO,
  ) => Promise<Currency>;
  getCurrency: (code: string) => Promise<Currency | null>;
  getCurrencies: (filters?: CurrencyFilters) => Promise<Currency[]>;
  currencyInUse: (code: string) => Promise<boolean>;
  deleteCurrency: (code: string) => Promise<void>;
}

export interface CurrencyService {
  createCurrency: (
    details: createCurrencyDTO,
    actingUserId: string,
  ) => Promise<Currency>;
  editCurrency: (
    code: string,
    details: updateCurrencyDTO,
    actingUserId: string,
  ) => Promise<Currency>;
  getCurrency: (code: string) => Promise<Currency>;
  getCurrencies: (filters?: CurrencyFilters) => Promise<Currency[]>;
  deleteCurrency: (code: string, actingUserId: string) => Promise<void>;
}
