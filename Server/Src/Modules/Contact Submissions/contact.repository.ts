import { Database } from "../../Config/Database";
import {
  ContactSubmission,
  ContactSubmissionRepository,
  createContactSubmissionDTO,
} from "./contact.types";

export class ContactSubmissionRepo implements ContactSubmissionRepository {
  constructor(private pg: Database) {}

  async createSubmission(
    details: createContactSubmissionDTO,
  ): Promise<ContactSubmission> {
    try {
      const sqlString =
          "INSERT INTO contact_submissions(name,email,subject,message) VALUES($1,$2,$3,$4) RETURNING *",
        sqlQuery = await this.pg.query(sqlString, [
          details.name,
          details.email,
          details.subject ?? null,
          details.message,
        ]);

      if (!sqlQuery) throw new Error("SQL Query error");

      return sqlQuery.rows[0];
    } catch (error) {
      throw error;
    }
  }

  async getSubmission(submissionId: string): Promise<ContactSubmission | null> {
    try {
      const sqlString = "SELECT * FROM contact_submissions WHERE id=$1",
        sqlQuery = await this.pg.query(sqlString, [submissionId]);

      if (!sqlQuery) throw new Error("SQL Query error");

      if (sqlQuery.rowCount === 0) return null;

      return sqlQuery.rows[0];
    } catch (error) {
      throw error;
    }
  }

  async getSubmissions(): Promise<ContactSubmission[]> {
    try {
      const sqlString =
          "SELECT * FROM contact_submissions ORDER BY created_at DESC",
        sqlQuery = await this.pg.query(sqlString);

      if (!sqlQuery) throw new Error("SQL Query error");

      return sqlQuery.rows;
    } catch (error) {
      throw error;
    }
  }
}
