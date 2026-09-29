import { Database } from "../../Config/Database";
import {
  Payment,
  PaymentFilters,
  PaymentRepository,
  updatePaymentStatusDTO,
} from "./payment.types";

export class PaymentRepo implements PaymentRepository {
  constructor(private pg: Database) {}

  async createPayment(details: {
    reference: string;
    client_id: string;
    invoice_id: string | null;
    amount: number;
    currency: string;
    authorization_url: string;
    metadata: Record<string, unknown> | null;
  }): Promise<Payment> {
    try {
      const sqlString =
          "INSERT INTO payment(reference,client_id,invoice_id,amount,currency,authorization_url,metadata) VALUES($1,$2,$3,$4,$5,$6,$7) RETURNING *",
        sqlQuery = await this.pg.query(sqlString, [
          details.reference,
          details.client_id,
          details.invoice_id,
          details.amount,
          details.currency,
          details.authorization_url,
          details.metadata,
        ]);

      if (!sqlQuery) throw new Error("SQL Query error");

      return sqlQuery.rows[0];
    } catch (error) {
      throw error;
    }
  }

  async getPayment(paymentId: string): Promise<Payment | null> {
    try {
      const sqlString = "SELECT * FROM payment WHERE id=$1",
        sqlQuery = await this.pg.query(sqlString, [paymentId]);

      if (!sqlQuery) throw new Error("SQL Query error");

      if (sqlQuery.rowCount === 0) return null;

      return sqlQuery.rows[0];
    } catch (error) {
      throw error;
    }
  }

  async getPaymentByReference(reference: string): Promise<Payment | null> {
    try {
      const sqlString = "SELECT * FROM payment WHERE reference=$1",
        sqlQuery = await this.pg.query(sqlString, [reference]);

      if (!sqlQuery) throw new Error("SQL Query error");

      if (sqlQuery.rowCount === 0) return null;

      return sqlQuery.rows[0];
    } catch (error) {
      throw error;
    }
  }

  async getPayments(filters?: PaymentFilters): Promise<Payment[]> {
    try {
      let conditions: string[] = [],
        values: any[] = [],
        paramIndex: number = 1;

      if (filters?.client_id) {
        conditions.push(`client_id=$${paramIndex++}`);
        values.push(filters.client_id);
      }

      if (filters?.invoice_id) {
        conditions.push(`invoice_id=$${paramIndex++}`);
        values.push(filters.invoice_id);
      }

      if (filters?.status) {
        conditions.push(`status=$${paramIndex++}`);
        values.push(filters.status);
      }

      const whereClause =
          conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "",
        sqlString = `SELECT * FROM payment ${whereClause} ORDER BY created_at DESC`,
        sqlQuery = await this.pg.query(sqlString, values);

      if (!sqlQuery) throw new Error("SQL Query error");

      return sqlQuery.rows;
    } catch (error) {
      throw error;
    }
  }

  async updatePaymentStatus(
    reference: string,
    details: updatePaymentStatusDTO,
  ): Promise<Payment> {
    try {
      const sqlString =
          `UPDATE payment SET status=$2, channel=$3, gateway_response=$4, paid_at=$5, updated_at=CURRENT_TIMESTAMP
           WHERE reference=$1 RETURNING *`,
        sqlQuery = await this.pg.query(sqlString, [
          reference,
          details.status,
          details.channel ?? null,
          details.gateway_response ?? null,
          details.paid_at ?? null,
        ]);

      if (!sqlQuery) throw new Error("SQL Query error");

      return sqlQuery.rows[0];
    } catch (error) {
      throw error;
    }
  }

  async getStuckPendingPayments(
    olderThanMinutes: number,
    limit: number,
  ): Promise<Payment[]> {
    try {
      const sqlString =
          `SELECT * FROM payment
           WHERE status='pending' AND created_at < now() - ($1 || ' minutes')::interval
           ORDER BY created_at ASC LIMIT $2`,
        sqlQuery = await this.pg.query(sqlString, [olderThanMinutes, limit]);

      if (!sqlQuery) throw new Error("SQL Query error");

      return sqlQuery.rows;
    } catch (error) {
      throw error;
    }
  }
}
