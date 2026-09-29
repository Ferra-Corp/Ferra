import { Database } from "../../Config/Database";
import {
  TeamMember,
  TeamMemberFilters,
  TeamRepository,
  createTeamMemberDTO,
  updateTeamMemberDTO,
} from "./team.types";

export class TeamRepo implements TeamRepository {
  constructor(private pg: Database) {}

  async createTeamMember(details: createTeamMemberDTO): Promise<TeamMember> {
    try {
      const sqlString =
          "INSERT INTO team(user_id,full_name,job_title,bio,photo_url,linkedin_url,display_order,is_published) VALUES($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *",
        sqlQuery = await this.pg.query(sqlString, [
          details.user_id ?? null,
          details.full_name,
          details.job_title,
          details.bio ?? null,
          details.photo_url ?? null,
          details.linkedin_url ?? null,
          details.display_order ?? null,
          details.is_published ?? true,
        ]);

      if (!sqlQuery) throw new Error("SQL Query error");

      return sqlQuery.rows[0];
    } catch (error) {
      throw error;
    }
  }

  async editTeamMember(
    teamMemberId: string,
    details: updateTeamMemberDTO,
  ): Promise<TeamMember> {
    try {
      let keys: string[] = [],
        values: any[] = [],
        paramIndex: number = 2;

      for (let [key, value] of Object.entries(details)) {
        keys.push(`${key}=$${paramIndex++}`);
        values.push(value);
      }

      const sqlString = `UPDATE team SET ${keys.join(", ")}, updated_at=CURRENT_TIMESTAMP WHERE id=$1 RETURNING *`,
        sqlQuery = await this.pg.query(sqlString, [teamMemberId, ...values]);

      if (!sqlQuery) throw new Error("SQL Query error");

      return sqlQuery.rows[0];
    } catch (error) {
      throw error;
    }
  }

  async getTeamMember(teamMemberId: string): Promise<TeamMember | null> {
    try {
      const sqlString = "SELECT * FROM team WHERE id=$1",
        sqlQuery = await this.pg.query(sqlString, [teamMemberId]);

      if (!sqlQuery) throw new Error("SQL Query error");

      if (sqlQuery.rowCount === 0) return null;

      return sqlQuery.rows[0];
    } catch (error) {
      throw error;
    }
  }

  async getTeamMembers(filters?: TeamMemberFilters): Promise<TeamMember[]> {
    try {
      let conditions: string[] = [],
        values: any[] = [],
        paramIndex: number = 1;

      if (filters?.is_published != undefined) {
        conditions.push(`is_published=$${paramIndex++}`);
        values.push(filters.is_published);
      }

      const whereClause =
          conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "",
        sqlString = `SELECT * FROM team ${whereClause} ORDER BY display_order NULLS LAST, full_name`,
        sqlQuery = await this.pg.query(sqlString, values);

      if (!sqlQuery) throw new Error("SQL Query error");

      return sqlQuery.rows;
    } catch (error) {
      throw error;
    }
  }

  async deleteTeamMember(teamMemberId: string): Promise<void> {
    try {
      const sqlString = "DELETE FROM team WHERE id=$1",
        sqlQuery = await this.pg.query(sqlString, [teamMemberId]);

      if (!sqlQuery) throw new Error("SQL Query error");
    } catch (error) {
      throw error;
    }
  }
}
