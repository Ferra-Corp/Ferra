import { db } from "../../Config/Db";
import { ExchangeRateRepo } from "./exchange-rate.repository";
import { ExchangeRateServ } from "./exchange-rate.service";

export const exchangeRateRepo = new ExchangeRateRepo(db);
export const exchangeRateService = new ExchangeRateServ(exchangeRateRepo);
