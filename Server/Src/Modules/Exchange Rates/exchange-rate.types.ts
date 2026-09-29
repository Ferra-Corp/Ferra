export type ExchangeRate = {
  id: string;
  base_currency: string;
  target_currency: string;
  rate: number;
  source: string;
  rate_date: string;
  fetched_at: string;
};

export type createExchangeRateDTO = Pick<
  ExchangeRate,
  "base_currency" | "target_currency" | "rate" | "source" | "rate_date"
>;
export type updateExchangeRateDTO = Partial<Pick<ExchangeRate, "rate" | "source">>;

export type ExchangeRateFilters = {
  base_currency?: string;
  target_currency?: string;
  rate_date?: string;
};

export interface ExchangeRateRepository {
  createExchangeRate: (
    details: createExchangeRateDTO,
  ) => Promise<ExchangeRate>;
  editExchangeRate: (
    exchangeRateId: string,
    details: updateExchangeRateDTO,
  ) => Promise<ExchangeRate>;
  getExchangeRate: (exchangeRateId: string) => Promise<ExchangeRate | null>;
  getExchangeRates: (
    filters?: ExchangeRateFilters,
  ) => Promise<ExchangeRate[]>;
  deleteExchangeRate: (exchangeRateId: string) => Promise<void>;
}

export interface ExchangeRateService {
  createExchangeRate: (
    details: createExchangeRateDTO,
    actingUserId: string,
  ) => Promise<ExchangeRate>;
  editExchangeRate: (
    exchangeRateId: string,
    details: updateExchangeRateDTO,
    actingUserId: string,
  ) => Promise<ExchangeRate>;
  getExchangeRate: (exchangeRateId: string) => Promise<ExchangeRate>;
  getExchangeRates: (
    filters?: ExchangeRateFilters,
  ) => Promise<ExchangeRate[]>;
  deleteExchangeRate: (
    exchangeRateId: string,
    actingUserId: string,
  ) => Promise<void>;
}
