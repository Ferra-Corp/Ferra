import { recordAudit } from "../Audit/audit.instance";
import { ServiceError } from "../../Utilities/Http";
import {
  ExchangeRate,
  ExchangeRateFilters,
  ExchangeRateRepository,
  ExchangeRateService,
  createExchangeRateDTO,
  updateExchangeRateDTO,
} from "./exchange-rate.types";

const requiredCreateFields: (keyof createExchangeRateDTO)[] = [
  "base_currency",
  "target_currency",
  "rate",
  "source",
  "rate_date",
];

const editableFields: (keyof updateExchangeRateDTO)[] = ["rate", "source"];

function isUniqueViolation(error: unknown): boolean {
  return (
    typeof error == "object" && error != null && (error as any).code == "23505"
  );
}

function isForeignKeyViolation(error: unknown): boolean {
  return (
    typeof error == "object" && error != null && (error as any).code == "23503"
  );
}

export class ExchangeRateServ implements ExchangeRateService {
  constructor(private repo: ExchangeRateRepository) {}

  async createExchangeRate(
    details: createExchangeRateDTO,
    actingUserId: string,
  ): Promise<ExchangeRate> {
    try {
      if (!details)
        throw new ServiceError("Exchange rate details must be provided", 400);

      for (let key of requiredCreateFields) {
        const value = details[key];

        if (value == null || value == undefined)
          throw new ServiceError(`${key} has an invalid value`, 400);
      }

      if (details.base_currency == details.target_currency)
        throw new ServiceError(
          "base_currency and target_currency must be different",
          400,
        );

      const newExchangeRate = await this.repo.createExchangeRate(details);

      await recordAudit({
        entity_type: "exchange_rate",
        entity_id: newExchangeRate.id,
        action: "create",
        user_id: actingUserId,
        new_values: newExchangeRate,
      });

      return newExchangeRate;
    } catch (error) {
      if (isUniqueViolation(error))
        throw new ServiceError(
          "A rate for this currency pair and date already exists",
          409,
        );

      if (isForeignKeyViolation(error))
        throw new ServiceError(
          "base_currency or target_currency does not reference a real currency",
          400,
        );

      throw error;
    }
  }

  async editExchangeRate(
    exchangeRateId: string,
    details: updateExchangeRateDTO,
    actingUserId: string,
  ): Promise<ExchangeRate> {
    try {
      if (!exchangeRateId || !details)
        throw new ServiceError(
          "Exchange rate id and new details must be provided",
          400,
        );

      let filteredDetails: Record<string, any> = {};

      for (let key of editableFields) {
        const value = details[key];

        if (value == undefined || value == null) continue;

        filteredDetails[key] = value;
      }

      if (Object.keys(filteredDetails).length <= 0)
        return await this.getExchangeRate(exchangeRateId);

      const currentExchangeRate =
        await this.repo.getExchangeRate(exchangeRateId);

      if (!currentExchangeRate)
        throw new ServiceError("Exchange rate not found", 404);

      const updatedExchangeRate = await this.repo.editExchangeRate(
        exchangeRateId,
        filteredDetails as updateExchangeRateDTO,
      );

      await recordAudit({
        entity_type: "exchange_rate",
        entity_id: exchangeRateId,
        action: "update",
        user_id: actingUserId,
        old_values: currentExchangeRate,
        new_values: filteredDetails,
      });

      return updatedExchangeRate;
    } catch (error) {
      throw error;
    }
  }

  async getExchangeRate(exchangeRateId: string): Promise<ExchangeRate> {
    try {
      if (!exchangeRateId)
        throw new ServiceError("Exchange rate id must be provided", 400);

      const exchangeRate = await this.repo.getExchangeRate(exchangeRateId);

      if (!exchangeRate)
        throw new ServiceError("Exchange rate not found", 404);

      return exchangeRate;
    } catch (error) {
      throw error;
    }
  }

  async getExchangeRates(
    filters?: ExchangeRateFilters,
  ): Promise<ExchangeRate[]> {
    try {
      return await this.repo.getExchangeRates(filters);
    } catch (error) {
      throw error;
    }
  }

  async deleteExchangeRate(
    exchangeRateId: string,
    actingUserId: string,
  ): Promise<void> {
    try {
      if (!exchangeRateId)
        throw new ServiceError("Exchange rate id must be provided", 400);

      const currentExchangeRate =
        await this.repo.getExchangeRate(exchangeRateId);

      if (!currentExchangeRate)
        throw new ServiceError("Exchange rate not found", 404);

      await this.repo.deleteExchangeRate(exchangeRateId);

      await recordAudit({
        entity_type: "exchange_rate",
        entity_id: exchangeRateId,
        action: "delete",
        user_id: actingUserId,
        old_values: currentExchangeRate,
      });
    } catch (error) {
      throw error;
    }
  }
}
