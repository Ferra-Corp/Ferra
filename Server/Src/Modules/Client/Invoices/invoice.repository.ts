import { Database } from "../../../Config/Database";
import {
  Invoice,
  InvoiceFilters,
  InvoiceRepository,
  createInvoiceDTO,
  updateInvoiceDTO,
} from "./invoice.types";

export class InvoiceRepo implements InvoiceRepository {
  constructor(private pg: Database) {}

  async createInvoice(details: createInvoiceDTO): Promise<Invoice> {
    try {
      const sqlString =
          "INSERT INTO client_invoice(client_id,project_id,amount,currency,status,payment_url,document_url,issued_date,due_date,description) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) RETURNING *",
        sqlQuery = await this.pg.query(sqlString, [
          details.client_id,
          details.project_id ?? null,
          details.amount,
          details.currency,
          details.status ?? "draft",
          details.payment_url ?? null,
          details.document_url ?? null,
          details.issued_date ?? null,
          details.due_date ?? null,
          details.description ?? null,
        ]);

      if (!sqlQuery) throw new Error("SQL Query error");

      return sqlQuery.rows[0];
    } catch (error) {
      throw error;
    }
  }

  async editInvoice(
    invoiceId: string,
    details: updateInvoiceDTO,
  ): Promise<Invoice> {
    try {
      let keys: string[] = [],
        values: any[] = [],
        paramIndex: number = 2;

      for (let [key, value] of Object.entries(details)) {
        keys.push(`${key}=$${paramIndex++}`);
        values.push(value);
      }

      const sqlString = `UPDATE client_invoice SET ${keys.join(", ")}, updated_at=CURRENT_TIMESTAMP WHERE id=$1 RETURNING *`,
        sqlQuery = await this.pg.query(sqlString, [invoiceId, ...values]);

      if (!sqlQuery) throw new Error("SQL Query error");

      return sqlQuery.rows[0];
    } catch (error) {
      throw error;
    }
  }

  async getInvoice(invoiceId: string): Promise<Invoice | null> {
    try {
      const sqlString = "SELECT * FROM client_invoice WHERE id=$1",
        sqlQuery = await this.pg.query(sqlString, [invoiceId]);

      if (!sqlQuery) throw new Error("SQL Query error");

      if (sqlQuery.rowCount === 0) return null;

      return sqlQuery.rows[0];
    } catch (error) {
      throw error;
    }
  }

  async getInvoices(filters?: InvoiceFilters): Promise<Invoice[]> {
    try {
      let conditions: string[] = [],
        values: any[] = [],
        paramIndex: number = 1;

      if (filters?.client_id) {
        conditions.push(`client_id=$${paramIndex++}`);
        values.push(filters.client_id);
      }

      if (filters?.project_id) {
        conditions.push(`project_id=$${paramIndex++}`);
        values.push(filters.project_id);
      }

      if (filters?.status) {
        conditions.push(`status=$${paramIndex++}`);
        values.push(filters.status);
      }

      const whereClause =
          conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "",
        sqlString = `SELECT * FROM client_invoice ${whereClause} ORDER BY created_at DESC`,
        sqlQuery = await this.pg.query(sqlString, values);

      if (!sqlQuery) throw new Error("SQL Query error");

      return sqlQuery.rows;
    } catch (error) {
      throw error;
    }
  }

  async deleteInvoice(invoiceId: string): Promise<void> {
    try {
      const sqlString = "DELETE FROM client_invoice WHERE id=$1",
        sqlQuery = await this.pg.query(sqlString, [invoiceId]);

      if (!sqlQuery) throw new Error("SQL Query error");
    } catch (error) {
      throw error;
    }
  }
}
