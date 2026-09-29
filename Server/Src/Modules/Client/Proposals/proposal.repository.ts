import { Database } from "../../../Config/Database";
import {
  Proposal,
  ProposalFilters,
  ProposalRepository,
  createProposalDTO,
  updateProposalDTO,
} from "./proposal.types";

export class ProposalRepo implements ProposalRepository {
  constructor(private pg: Database) {}

  async createProposal(details: createProposalDTO): Promise<Proposal> {
    try {
      const sqlString =
          "INSERT INTO proposal(client_id,project_id,title,description,scope_of_work,investment,value,currency,valid_until,status,document_url) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) RETURNING *",
        sqlQuery = await this.pg.query(sqlString, [
          details.client_id,
          details.project_id ?? null,
          details.title,
          details.description ?? null,
          details.scope_of_work ?? null,
          details.investment ?? null,
          details.value ?? null,
          details.currency ?? null,
          details.valid_until ?? null,
          details.status ?? "draft",
          details.document_url ?? null,
        ]);

      if (!sqlQuery) throw new Error("SQL Query error");

      return sqlQuery.rows[0];
    } catch (error) {
      throw error;
    }
  }

  async editProposal(
    proposalId: string,
    details: updateProposalDTO,
  ): Promise<Proposal> {
    try {
      let keys: string[] = [],
        values: any[] = [],
        paramIndex: number = 2;

      for (let [key, value] of Object.entries(details)) {
        keys.push(`${key}=$${paramIndex++}`);
        values.push(value);
      }

      const sqlString = `UPDATE proposal SET ${keys.join(", ")}, updated_at=CURRENT_TIMESTAMP WHERE id=$1 RETURNING *`,
        sqlQuery = await this.pg.query(sqlString, [proposalId, ...values]);

      if (!sqlQuery) throw new Error("SQL Query error");

      return sqlQuery.rows[0];
    } catch (error) {
      throw error;
    }
  }

  async getProposal(proposalId: string): Promise<Proposal | null> {
    try {
      const sqlString = "SELECT * FROM proposal WHERE id=$1",
        sqlQuery = await this.pg.query(sqlString, [proposalId]);

      if (!sqlQuery) throw new Error("SQL Query error");

      if (sqlQuery.rowCount === 0) return null;

      return sqlQuery.rows[0];
    } catch (error) {
      throw error;
    }
  }

  async getProposals(filters?: ProposalFilters): Promise<Proposal[]> {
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
        sqlString = `SELECT * FROM proposal ${whereClause} ORDER BY created_at DESC`,
        sqlQuery = await this.pg.query(sqlString, values);

      if (!sqlQuery) throw new Error("SQL Query error");

      return sqlQuery.rows;
    } catch (error) {
      throw error;
    }
  }

  async deleteProposal(proposalId: string): Promise<void> {
    try {
      const sqlString = "DELETE FROM proposal WHERE id=$1",
        sqlQuery = await this.pg.query(sqlString, [proposalId]);

      if (!sqlQuery) throw new Error("SQL Query error");
    } catch (error) {
      throw error;
    }
  }
}
