import { Database } from "../../../Config/Database";
import {
  Client,
  ClientFilters,
  ClientRepository,
  updateClientDTO,
} from "./client.types";

export class ClientRepo implements ClientRepository {
  constructor(private pg: Database) {}

  async getClient(clientId: string): Promise<Client | null> {
    try {
      const sqlString =
          "SELECT id,company_name,contact_name,email,phone_number,is_active,created_at,updated_at,deleted_at FROM client WHERE id=$1 AND deleted_at IS NULL",
        sqlQuery = await this.pg.query(sqlString, [clientId]);

      if (!sqlQuery) throw new Error("SQL Query error");

      if (sqlQuery.rowCount === 0) return null;

      return sqlQuery.rows[0];
    } catch (error) {
      throw error;
    }
  }

  async getClients(filters?: ClientFilters): Promise<Client[]> {
    try {
      let conditions: string[] = ["deleted_at IS NULL"],
        values: any[] = [],
        paramIndex: number = 1;

      if (filters?.is_active != undefined) {
        conditions.push(`is_active=$${paramIndex++}`);
        values.push(filters.is_active);
      }

      const sqlString =
          `SELECT id,company_name,contact_name,email,phone_number,is_active,created_at,updated_at,deleted_at
           FROM client WHERE ${conditions.join(" AND ")} ORDER BY company_name`,
        sqlQuery = await this.pg.query(sqlString, values);

      if (!sqlQuery) throw new Error("SQL Query error");

      return sqlQuery.rows;
    } catch (error) {
      throw error;
    }
  }

  async editClient(
    clientId: string,
    details: updateClientDTO,
  ): Promise<Client> {
    try {
      let keys: string[] = [],
        values: any[] = [],
        paramIndex: number = 2;

      for (let [key, value] of Object.entries(details)) {
        keys.push(`${key}=$${paramIndex++}`);
        values.push(value);
      }

      const sqlString =
          `UPDATE client SET ${keys.join(", ")}, updated_at=CURRENT_TIMESTAMP
           WHERE id=$1 AND deleted_at IS NULL
           RETURNING id,company_name,contact_name,email,phone_number,is_active,created_at,updated_at,deleted_at`,
        sqlQuery = await this.pg.query(sqlString, [clientId, ...values]);

      if (!sqlQuery) throw new Error("SQL Query error");

      return sqlQuery.rows[0];
    } catch (error) {
      throw error;
    }
  }

  async deactivateClient(clientId: string): Promise<Client> {
    try {
      const sqlString =
          `UPDATE client SET is_active=false, updated_at=CURRENT_TIMESTAMP
           WHERE id=$1 AND deleted_at IS NULL
           RETURNING id,company_name,contact_name,email,phone_number,is_active,created_at,updated_at,deleted_at`,
        sqlQuery = await this.pg.query(sqlString, [clientId]);

      if (!sqlQuery) throw new Error("SQL Query error");

      return sqlQuery.rows[0];
    } catch (error) {
      throw error;
    }
  }

  async activateClient(clientId: string): Promise<Client> {
    try {
      const sqlString =
          `UPDATE client SET is_active=true, updated_at=CURRENT_TIMESTAMP
           WHERE id=$1 AND deleted_at IS NULL
           RETURNING id,company_name,contact_name,email,phone_number,is_active,created_at,updated_at,deleted_at`,
        sqlQuery = await this.pg.query(sqlString, [clientId]);

      if (!sqlQuery) throw new Error("SQL Query error");

      return sqlQuery.rows[0];
    } catch (error) {
      throw error;
    }
  }

  async deleteClient(clientId: string): Promise<void> {
    try {
      const sqlString =
          "UPDATE client SET deleted_at=CURRENT_TIMESTAMP WHERE id=$1 AND deleted_at IS NULL",
        sqlQuery = await this.pg.query(sqlString, [clientId]);

      if (!sqlQuery) throw new Error("SQL Query error");
    } catch (error) {
      throw error;
    }
  }
}
