import { Database } from "../../Config/Database";
import {
  Billing,
  BillingRepository,
  createBillingDTO,
  updateBillingDTO,
} from "./billing.types";

export class BillingRepo implements BillingRepository {
  constructor(private pg: Database) {}

  async createBilling(billingDetails: createBillingDTO): Promise<Billing> {
    try {
      const sqlString =
          "INSERT INTO billing(type,recurrence,amount,currency,project_id,client_id,entry_date) VALUES($1,$2,$3,$4,$5,$6,$7) RETURNING *",
        sqlQuery = await this.pg.query(sqlString, [
          billingDetails.type,
          billingDetails.recurrence,
          billingDetails.amount,
          billingDetails.currency,
          billingDetails.project_id,
          billingDetails.client_id ?? null,
          billingDetails.entry_date,
        ]);

      if (!sqlQuery) throw new Error("SQL Query error");

      return sqlQuery.rows[0];
    } catch (error) {
      throw error;
    }
  }

  async editBilling(
    billingId: string,
    details: updateBillingDTO,
  ): Promise<Billing> {
    try {
      let keys: string[] = [],
        values: any[] = [],
        paramIndex: number = 2;

      for (let [key, value] of Object.entries(details)) {
        keys.push(`${key}=$${paramIndex++}`);
        values.push(value);
      }

      const sqlString = `UPDATE billing SET ${keys.join(", ")}, updated_at=CURRENT_TIMESTAMP WHERE id=$1 RETURNING *`,
        sqlQuery = await this.pg.query(sqlString, [billingId, ...values]);

      if (!sqlQuery) throw new Error("SQL Query error");

      return sqlQuery.rows[0];
    } catch (error) {
      throw error;
    }
  }

  async getBilling(billingId: string): Promise<Billing | null> {
    try {
      const sqlString = "SELECT * FROM billing where id=$1",
        sqlQuery = await this.pg.query(sqlString, [billingId]);

      if (!sqlQuery) throw new Error("SQL Query error");

      if (sqlQuery.rowCount === 0) return null;

      return sqlQuery.rows[0];
    } catch (error) {
      throw error;
    }
  }

  async getBillings(): Promise<Billing[]> {
    try {
      const sqlString = "SELECT * FROM billing",
        sqlQuery = await this.pg.query(sqlString);

      if (!sqlQuery) throw new Error("SQL Query error");

      return sqlQuery.rows;
    } catch (error) {
      throw error;
    }
  }

  async deleteBilling(billingId: string): Promise<void> {
    try {
      const sqlString = "DELETE FROM billing WHERE id=$1",
        sqlQuery = await this.pg.query(sqlString, [billingId]);

      if (!sqlQuery) throw new Error("SQL Query error");
    } catch (error) {
      throw error;
    }
  }
}
