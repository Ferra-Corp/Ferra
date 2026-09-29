import { currencyRepo, exchangeRateRepo } from "../../Data Objects/Dto";
import {
  EXCHANGE_RATE_SOURCE,
  fetchLatestRates,
} from "../../Utilities/ExchangeRateApi";
import { emitExchangeRatesUpdated } from "../../Utilities/Socket";
import { Info, Warning } from "../../Utilities/Logger";

// KES is Ferra's home currency and the only Paystack-enabled one on the
// current account (see payment.service.ts) — every other active currency
// syncs its rate to/from KES.
const HOME_CURRENCY = "KES";

// The API's own data only refreshes once a day — polling faster than that
// would just re-fetch identical numbers.
const SYNC_INTERVAL_MS = 24 * 60 * 60 * 1000;

function todayDateOnly(): string {
  const now = new Date();

  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

async function upsertRate(
  base: string,
  target: string,
  rate: number,
  rateDate: string,
): Promise<void> {
  try {
    const existing = await exchangeRateRepo.getExchangeRates({
      base_currency: base,
      target_currency: target,
      rate_date: rateDate,
    });

    const rateString = rate.toFixed(8);

    if (existing.length > 0) {
      await exchangeRateRepo.editExchangeRate(existing[0].id, {
        rate: rateString,
        source: EXCHANGE_RATE_SOURCE,
      });
    } else {
      await exchangeRateRepo.createExchangeRate({
        base_currency: base,
        target_currency: target,
        rate: rateString,
        source: EXCHANGE_RATE_SOURCE,
        rate_date: rateDate,
      });
    }
  } catch (error) {
    Warning(
      `Failed to upsert exchange rate ${base}->${target}: ${(error as Error).message}`,
    );
  }
}

export async function runExchangeRateSync(): Promise<void> {
  const currencies = await currencyRepo.getCurrencies({ is_active: true }),
    foreignCurrencies = currencies.filter((c) => c.code != HOME_CURRENCY);

  if (foreignCurrencies.length <= 0) return;

  const snapshot = await fetchLatestRates(HOME_CURRENCY);

  if (!snapshot) return;

  const rateDate = todayDateOnly();

  for (let currency of foreignCurrencies) {
    const homeToForeign = snapshot.rates[currency.code];

    if (homeToForeign == null || homeToForeign <= 0) {
      Warning(
        `No ${HOME_CURRENCY}->${currency.code} rate in the exchange rate API response`,
      );
      continue;
    }

    // KES -> X, straight from the API response.
    await upsertRate(HOME_CURRENCY, currency.code, homeToForeign, rateDate);
    // X -> KES — the direction payment.service.ts actually queries. A
    // precise reciprocal of the same figure, not a synthesized cross-rate.
    await upsertRate(currency.code, HOME_CURRENCY, 1 / homeToForeign, rateDate);
  }

  Info(`Exchange rate sync completed for ${foreignCurrencies.length} currencies`);
  emitExchangeRatesUpdated();
}

export function startExchangeRateSync(): void {
  runExchangeRateSync().catch((error) =>
    Warning(`Exchange rate sync failed: ${(error as Error).message}`),
  );

  setInterval(() => {
    runExchangeRateSync().catch((error) =>
      Warning(`Exchange rate sync sweep failed: ${(error as Error).message}`),
    );
  }, SYNC_INTERVAL_MS);

  Info("Exchange rate sync scheduled");
}
