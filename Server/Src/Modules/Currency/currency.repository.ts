import { Database } from "../../Config/Database";
import {
  Currency,
  CurrencyFilters,
  CurrencyRepository,
  createCurrencyDTO,
  updateCurrencyDTO,
} from "./currency.types";

export class CurrencyRepo implements CurrencyRepository {
  constructor(private pg: Database) {}

  async createCurrency(details: createCurrencyDTO): Promise<Currency> {
    try {
      const sqlString =
          "INSERT INTO currency(code,symbol,name,decimal_places,is_active,sort_order) VALUES($1,$2,$3,$4,$5,$6) RETURNING *",
        sqlQuery = await this.pg.query(sqlString, [
          details.code,
          details.symbol,
          details.name,
          details.decimal_places ?? 2,
          details.is_active ?? true,
          details.sort_order ?? 0,
        ]);

      if (!sqlQuery) throw new Error("SQL Query error");

      return sqlQuery.rows[0];
    } catch (error) {
      throw error;
    }
  }

  async editCurrency(
    code: string,
    details: updateCurrencyDTO,
  ): Promise<Currency> {
    try {
      let keys: string[] = [],
        values: any[] = [],
        paramIndex: number = 2;

      for (let [key, value] of Object.entries(details)) {
        keys.push(`${key}=$${paramIndex++}`);
        values.push(value);
      }

      const sqlString = `UPDATE currency SET ${keys.join(", ")} WHERE code=$1 RETURNING *`,
        sqlQuery = await this.pg.query(sqlString, [code, ...values]);

      if (!sqlQuery) throw new Error("SQL Query error");

      return sqlQuery.rows[0];
    } catch (error) {
      throw error;
    }
  }

  async getCurrency(code: string): Promise<Currency | null> {
    try {
      const sqlString = "SELECT * FROM currency WHERE code=$1",
        sqlQuery = await this.pg.query(sqlString, [code]);

      if (!sqlQuery) throw new Error("SQL Query error");

      if (sqlQuery.rowCount === 0) return null;

      return sqlQuery.rows[0];
    } catch (error) {
      throw error;
    }
  }

  async getCurrencies(filters?: CurrencyFilters): Promise<Currency[]> {
    try {
      let conditions: string[] = [],
        values: any[] = [],
        paramIndex: number = 1;

      if (filters?.is_active != undefined) {
        conditions.push(`is_active=$${paramIndex++}`);
        values.push(filters.is_active);
      }

      const whereClause =
          conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "",
        sqlString = `SELECT * FROM currency ${whereClause} ORDER BY sort_order, code`,
        sqlQuery = await this.pg.query(sqlString, values);

      if (!sqlQuery) throw new Error("SQL Query error");

      return sqlQuery.rows;
    } catch (error) {
      throw error;
    }
  }

  async currencyInUse(code: string): Promise<boolean> {
    try {
      const sqlString =
          `SELECT 1 WHERE
            EXISTS (SELECT 1 FROM billing WHERE currency=$1)
            OR EXISTS (SELECT 1 FROM client_invoice WHERE currency=$1)
            OR EXISTS (SELECT 1 FROM exchange_rate WHERE base_currency=$1 OR target_currency=$1)`,
        sqlQuery = await this.pg.query(sqlString, [code]);

      if (!sqlQuery) throw new Error("SQL Query error");

      return (sqlQuery.rowCount ?? 0) > 0;
    } catch (error) {
      throw error;
    }
  }

  async deleteCurrency(code: string): Promise<void> {
    try {
      const sqlString = "DELETE FROM currency WHERE code=$1",
        sqlQuery = await this.pg.query(sqlString, [code]);

      if (!sqlQuery) throw new Error("SQL Query error");
    } catch (error) {
      throw error;
    }
  }
}
