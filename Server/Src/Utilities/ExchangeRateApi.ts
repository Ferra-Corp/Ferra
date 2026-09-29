import { Warning } from "./Logger";

// Keyless, no-signup endpoint (confirmed live + against exchangerate-api.com's
// own docs) — commercial use is explicitly permitted with attribution, which
// is what the `source` field on exchange_rate rows is for. Updates once a
// day at the source, so there's no value in polling more often than that.
const EXCHANGE_RATE_API_URL = "https://open.er-api.com/v6/latest";
export const EXCHANGE_RATE_SOURCE = "Exchange Rate API (open.er-api.com)";

export type ExchangeRateSnapshot = {
  base: string;
  rates: Record<string, number>;
};

// Never throws — a bad/unreachable API response degrades to null so the
// sync can skip this cycle rather than crash the server.
export async function fetchLatestRates(
  baseCurrency: string,
): Promise<ExchangeRateSnapshot | null> {
  try {
    const response = await fetch(`${EXCHANGE_RATE_API_URL}/${baseCurrency}`);

    const body = await response.json().catch(() => null);

    if (!response.ok || !body || body.result != "success" || !body.rates) {
      Warning(`Exchange rate API error: ${JSON.stringify(body ?? response.status)}`);
      return null;
    }

    return { base: body.base_code ?? baseCurrency, rates: body.rates };
  } catch (error) {
    Warning(`Exchange rate API request failed: ${(error as Error).message}`);
    return null;
  }
}
