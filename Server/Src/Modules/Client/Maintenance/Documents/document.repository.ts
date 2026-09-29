import { Database } from "../../../../Config/Database";
import {
  MaintenanceDocument,
  MaintenanceDocumentFilters,
  MaintenanceDocumentRepository,
  createMaintenanceDocumentDTO,
  updateMaintenanceDocumentDTO,
} from "./document.types";

export class MaintenanceDocumentRepo
  implements MaintenanceDocumentRepository
{
  constructor(private pg: Database) {}

  async createDocument(
    details: createMaintenanceDocumentDTO,
  ): Promise<MaintenanceDocument> {
    try {
      const sqlString =
          "INSERT INTO maintenance_document(maintenance_id,title,category,document_url,amount,currency,document_date,description) VALUES($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *",
        sqlQuery = await this.pg.query(sqlString, [
          details.maintenance_id,
          details.title,
          details.category ?? null,
          details.document_url,
          details.amount ?? null,
          details.currency ?? null,
          details.document_date ?? null,
          details.description ?? null,
        ]);

      if (!sqlQuery) throw new Error("SQL Query error");

      return sqlQuery.rows[0];
    } catch (error) {
      throw error;
    }
  }

  async editDocument(
    documentId: string,
    details: updateMaintenanceDocumentDTO,
  ): Promise<MaintenanceDocument> {
    try {
      let keys: string[] = [],
        values: any[] = [],
        paramIndex: number = 2;

      for (let [key, value] of Object.entries(details)) {
        keys.push(`${key}=$${paramIndex++}`);
        values.push(value);
      }

      const sqlString = `UPDATE maintenance_document SET ${keys.join(", ")}, updated_at=CURRENT_TIMESTAMP WHERE id=$1 RETURNING *`,
        sqlQuery = await this.pg.query(sqlString, [documentId, ...values]);

      if (!sqlQuery) throw new Error("SQL Query error");

      return sqlQuery.rows[0];
    } catch (error) {
      throw error;
    }
  }

  async getDocument(
    documentId: string,
  ): Promise<MaintenanceDocument | null> {
    try {
      const sqlString = "SELECT * FROM maintenance_document WHERE id=$1",
        sqlQuery = await this.pg.query(sqlString, [documentId]);

      if (!sqlQuery) throw new Error("SQL Query error");

      if (sqlQuery.rowCount === 0) return null;

      return sqlQuery.rows[0];
    } catch (error) {
      throw error;
    }
  }

  async getDocuments(
    filters?: MaintenanceDocumentFilters,
  ): Promise<MaintenanceDocument[]> {
    try {
      let conditions: string[] = [],
        values: any[] = [],
        paramIndex: number = 1;

      if (filters?.maintenance_id) {
        conditions.push(`maintenance_id=$${paramIndex++}`);
        values.push(filters.maintenance_id);
      }

      const whereClause =
          conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "",
        sqlString = `SELECT * FROM maintenance_document ${whereClause} ORDER BY created_at DESC`,
        sqlQuery = await this.pg.query(sqlString, values);

      if (!sqlQuery) throw new Error("SQL Query error");

      return sqlQuery.rows;
    } catch (error) {
      throw error;
    }
  }

  async deleteDocument(documentId: string): Promise<void> {
    try {
      const sqlString = "DELETE FROM maintenance_document WHERE id=$1",
        sqlQuery = await this.pg.query(sqlString, [documentId]);

      if (!sqlQuery) throw new Error("SQL Query error");
    } catch (error) {
      throw error;
    }
  }
}
