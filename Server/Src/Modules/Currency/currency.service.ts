import { recordAudit } from "../Audit/audit.instance";
import { ServiceError } from "../../Utilities/Http";
import {
  Currency,
  CurrencyFilters,
  CurrencyRepository,
  CurrencyService,
  createCurrencyDTO,
  updateCurrencyDTO,
} from "./currency.types";

const requiredCreateFields: (keyof createCurrencyDTO)[] = [
  "code",
  "symbol",
  "name",
];

const editableFields: (keyof updateCurrencyDTO)[] = [
  "symbol",
  "name",
  "decimal_places",
  "is_active",
  "sort_order",
];

function isUniqueViolation(error: unknown): boolean {
  return (
    typeof error == "object" && error != null && (error as any).code == "23505"
  );
}

export class CurrencyServ implements CurrencyService {
  constructor(private repo: CurrencyRepository) {}

  async createCurrency(
    details: createCurrencyDTO,
    actingUserId: string,
  ): Promise<Currency> {
    try {
      if (!details) throw new ServiceError("Currency details must be provided", 400);

      for (let key of requiredCreateFields) {
        const value = details[key];

        if (value == null || value == undefined)
          throw new ServiceError(`${key} has an invalid value`, 400);
      }

      const normalized: createCurrencyDTO = {
        ...details,
        code: details.code.toUpperCase(),
      };

      const newCurrency = await this.repo.createCurrency(normalized);

      await recordAudit({
        entity_type: "currency",
        entity_id: newCurrency.code,
        action: "create",
        user_id: actingUserId,
        new_values: newCurrency,
      });

      return newCurrency;
    } catch (error) {
      if (isUniqueViolation(error))
        throw new ServiceError("This currency code already exists", 409);

      throw error;
    }
  }

  async editCurrency(
    code: string,
    details: updateCurrencyDTO,
    actingUserId: string,
  ): Promise<Currency> {
    try {
      if (!code || !details)
        throw new ServiceError(
          "Currency code and new details must be provided",
          400,
        );

      let filteredDetails: Record<string, any> = {};

      for (let key of editableFields) {
        const value = details[key];

        if (value == undefined || value == null) continue;

        filteredDetails[key] = value;
      }

      if (Object.keys(filteredDetails).length <= 0)
        return await this.getCurrency(code);

      const currentCurrency = await this.repo.getCurrency(code);

      if (!currentCurrency) throw new ServiceError("Currency not found", 404);

      const updatedCurrency = await this.repo.editCurrency(
        code,
        filteredDetails as updateCurrencyDTO,
      );

      await recordAudit({
        entity_type: "currency",
        entity_id: code,
        action: "update",
        user_id: actingUserId,
        old_values: currentCurrency,
        new_values: filteredDetails,
      });

      return updatedCurrency;
    } catch (error) {
      throw error;
    }
  }

  async getCurrency(code: string): Promise<Currency> {
    try {
      if (!code) throw new ServiceError("Currency code must be provided", 400);

      const currency = await this.repo.getCurrency(code.toUpperCase());

      if (!currency) throw new ServiceError("Currency not found", 404);

      return currency;
    } catch (error) {
      throw error;
    }
  }

  async getCurrencies(filters?: CurrencyFilters): Promise<Currency[]> {
    try {
      return await this.repo.getCurrencies(filters);
    } catch (error) {
      throw error;
    }
  }

  async deleteCurrency(code: string, actingUserId: string): Promise<void> {
    try {
      if (!code) throw new ServiceError("Currency code must be provided", 400);

      const currentCurrency = await this.repo.getCurrency(code);

      if (!currentCurrency) throw new ServiceError("Currency not found", 404);

      const inUse = await this.repo.currencyInUse(code);

      if (inUse)
        throw new ServiceError(
          "Cannot delete a currency that is referenced by billing, invoices, or exchange rates",
          409,
        );

      await this.repo.deleteCurrency(code);

      await recordAudit({
        entity_type: "currency",
        entity_id: code,
        action: "delete",
        user_id: actingUserId,
        old_values: currentCurrency,
      });
    } catch (error) {
      throw error;
    }
  }
}
