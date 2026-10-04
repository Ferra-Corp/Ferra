import { Database } from "../../Config/Database";
import {
  Project,
  ProjectFilters,
  ProjectRepository,
  createProjectDTO,
  updateProjectDTO,
} from "./project.types";

export class ProjectRepo implements ProjectRepository {
  constructor(private pg: Database) {}

  async createProject(details: createProjectDTO): Promise<Project> {
    try {
      const sqlString =
          "INSERT INTO project(name,description,photo_url,scope,status,client_id,budget,compute_cost_to_date,railway_project_id,start_date,end_date,is_published,public_tagline,public_url,public_category,display_order,featured) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17) RETURNING *",
        sqlQuery = await this.pg.query(sqlString, [
          details.name,
          details.description ?? null,
          details.photo_url ?? null,
          details.scope,
          details.status ?? "active",
          details.client_id ?? null,
          details.budget ?? null,
          details.compute_cost_to_date ?? null,
          details.railway_project_id ?? null,
          details.start_date ?? null,
          details.end_date ?? null,
          details.is_published ?? false,
          details.public_tagline ?? null,
          details.public_url ?? null,
          details.public_category ?? null,
          details.display_order ?? null,
          details.featured ?? false,
        ]);

      if (!sqlQuery) throw new Error("SQL Query error");

      return sqlQuery.rows[0];
    } catch (error) {
      throw error;
    }
  }

  async editProject(
    projectId: string,
    details: updateProjectDTO,
  ): Promise<Project> {
    try {
      let keys: string[] = [],
        values: any[] = [],
        paramIndex: number = 2;

      for (let [key, value] of Object.entries(details)) {
        keys.push(`${key}=$${paramIndex++}`);
        values.push(value);
      }

      const sqlString = `UPDATE project SET ${keys.join(", ")}, updated_at=CURRENT_TIMESTAMP WHERE id=$1 AND deleted_at IS NULL RETURNING *`,
        sqlQuery = await this.pg.query(sqlString, [projectId, ...values]);

      if (!sqlQuery) throw new Error("SQL Query error");

      return sqlQuery.rows[0];
    } catch (error) {
      throw error;
    }
  }

  async getProject(projectId: string): Promise<Project | null> {
    try {
      const sqlString =
          "SELECT * FROM project WHERE id=$1 AND deleted_at IS NULL",
        sqlQuery = await this.pg.query(sqlString, [projectId]);

      if (!sqlQuery) throw new Error("SQL Query error");

      if (sqlQuery.rowCount === 0) return null;

      return sqlQuery.rows[0];
    } catch (error) {
      throw error;
    }
  }

  async getProjects(filters?: ProjectFilters): Promise<Project[]> {
    try {
      let conditions: string[] = ["deleted_at IS NULL"],
        values: any[] = [],
        paramIndex: number = 1;

      if (filters?.scope) {
        conditions.push(`scope=$${paramIndex++}`);
        values.push(filters.scope);
      }

      if (filters?.client_id) {
        conditions.push(`client_id=$${paramIndex++}`);
        values.push(filters.client_id);
      }

      if (filters?.status) {
        conditions.push(`status=$${paramIndex++}`);
        values.push(filters.status);
      }

      const sqlString = `SELECT * FROM project WHERE ${conditions.join(" AND ")} ORDER BY created_at DESC`,
        sqlQuery = await this.pg.query(sqlString, values);

      if (!sqlQuery) throw new Error("SQL Query error");

      return sqlQuery.rows;
    } catch (error) {
      throw error;
    }
  }

  async getProjectsWithRailwayId(): Promise<Project[]> {
    try {
      const sqlString =
          "SELECT * FROM project WHERE railway_project_id IS NOT NULL AND deleted_at IS NULL",
        sqlQuery = await this.pg.query(sqlString, []);

      if (!sqlQuery) throw new Error("SQL Query error");

      return sqlQuery.rows;
    } catch (error) {
      throw error;
    }
  }

  async incrementComputeCost(projectId: string, amount: number): Promise<void> {
    try {
      const sqlString =
          "UPDATE project SET compute_cost_to_date = COALESCE(compute_cost_to_date, 0) + $1 WHERE id=$2 AND deleted_at IS NULL",
        sqlQuery = await this.pg.query(sqlString, [amount, projectId]);

      if (!sqlQuery) throw new Error("SQL Query error");
    } catch (error) {
      throw error;
    }
  }

  async deleteProject(projectId: string): Promise<void> {
    try {
      const sqlString =
          "UPDATE project SET deleted_at=CURRENT_TIMESTAMP WHERE id=$1 AND deleted_at IS NULL",
        sqlQuery = await this.pg.query(sqlString, [projectId]);

      if (!sqlQuery) throw new Error("SQL Query error");
    } catch (error) {
      throw error;
    }
  }

  // Only one project may be featured at a time — called before setting a new
  // one, so the single-click toggle doesn't require manually unfeaturing the
  // old one first. The partial unique index on (featured) WHERE featured is
  // the actual guarantee; this just keeps the UX a one-step action.
  async clearFeaturedProjects(exceptProjectId?: string): Promise<void> {
    try {
      const sqlString = exceptProjectId
          ? "UPDATE project SET featured=false, updated_at=CURRENT_TIMESTAMP WHERE featured=true AND id!=$1 AND deleted_at IS NULL"
          : "UPDATE project SET featured=false, updated_at=CURRENT_TIMESTAMP WHERE featured=true AND deleted_at IS NULL",
        sqlQuery = await this.pg.query(
          sqlString,
          exceptProjectId ? [exceptProjectId] : [],
        );

      if (!sqlQuery) throw new Error("SQL Query error");
    } catch (error) {
      throw error;
    }
  }
}
