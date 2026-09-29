import { Database } from "../../Config/Database";
import {
  ExchangeRate,
  ExchangeRateFilters,
  ExchangeRateRepository,
  createExchangeRateDTO,
  updateExchangeRateDTO,
} from "./exchange-rate.types";

export class ExchangeRateRepo implements ExchangeRateRepository {
  constructor(private pg: Database) {}

  async createExchangeRate(
    details: createExchangeRateDTO,
  ): Promise<ExchangeRate> {
    try {
      const sqlString =
          "INSERT INTO exchange_rate(base_currency,target_currency,rate,source,rate_date) VALUES($1,$2,$3,$4,$5) RETURNING *",
        sqlQuery = await this.pg.query(sqlString, [
          details.base_currency,
          details.target_currency,
          details.rate,
          details.source,
          details.rate_date,
        ]);

      if (!sqlQuery) throw new Error("SQL Query error");

      return sqlQuery.rows[0];
    } catch (error) {
      throw error;
    }
  }

  async editExchangeRate(
    exchangeRateId: string,
    details: updateExchangeRateDTO,
  ): Promise<ExchangeRate> {
    try {
      let keys: string[] = [],
        values: any[] = [],
        paramIndex: number = 2;

      for (let [key, value] of Object.entries(details)) {
        keys.push(`${key}=$${paramIndex++}`);
        values.push(value);
      }

      const sqlString = `UPDATE exchange_rate SET ${keys.join(", ")} WHERE id=$1 RETURNING *`,
        sqlQuery = await this.pg.query(sqlString, [
          exchangeRateId,
          ...values,
        ]);

      if (!sqlQuery) throw new Error("SQL Query error");

      return sqlQuery.rows[0];
    } catch (error) {
      throw error;
    }
  }

  async getExchangeRate(
    exchangeRateId: string,
  ): Promise<ExchangeRate | null> {
    try {
      const sqlString = "SELECT * FROM exchange_rate WHERE id=$1",
        sqlQuery = await this.pg.query(sqlString, [exchangeRateId]);

      if (!sqlQuery) throw new Error("SQL Query error");

      if (sqlQuery.rowCount === 0) return null;

      return sqlQuery.rows[0];
    } catch (error) {
      throw error;
    }
  }

  async getExchangeRates(
    filters?: ExchangeRateFilters,
  ): Promise<ExchangeRate[]> {
    try {
      let conditions: string[] = [],
        values: any[] = [],
        paramIndex: number = 1;

      if (filters?.base_currency) {
        conditions.push(`base_currency=$${paramIndex++}`);
        values.push(filters.base_currency);
      }

      if (filters?.target_currency) {
        conditions.push(`target_currency=$${paramIndex++}`);
        values.push(filters.target_currency);
      }

      if (filters?.rate_date) {
        conditions.push(`rate_date=$${paramIndex++}`);
        values.push(filters.rate_date);
      }

      const whereClause =
          conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "",
        sqlString = `SELECT * FROM exchange_rate ${whereClause} ORDER BY rate_date DESC, base_currency, target_currency`,
        sqlQuery = await this.pg.query(sqlString, values);

      if (!sqlQuery) throw new Error("SQL Query error");

      return sqlQuery.rows;
    } catch (error) {
      throw error;
    }
  }

  async deleteExchangeRate(exchangeRateId: string): Promise<void> {
    try {
      const sqlString = "DELETE FROM exchange_rate WHERE id=$1",
        sqlQuery = await this.pg.query(sqlString, [exchangeRateId]);

      if (!sqlQuery) throw new Error("SQL Query error");
    } catch (error) {
      throw error;
    }
  }
}
