import { db } from "../../Config/Db";
import { CurrencyRepo } from "./currency.repository";
import { CurrencyServ } from "./currency.service";

export const currencyRepo = new CurrencyRepo(db);
export const currencyService = new CurrencyServ(currencyRepo);
