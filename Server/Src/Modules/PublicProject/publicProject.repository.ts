import { Database } from "../../Config/Database";
import { PublicProject, PublicProjectRepository } from "./publicProject.types";

export class PublicProjectRepo implements PublicProjectRepository {
  constructor(private pg: Database) {}

  // This exact column list is the entire security boundary for this module —
  // budget, client_id, railway_project_id, description, scope, and status
  // must never appear here, since this query backs a fully public endpoint.
  async getPublishedProjects(): Promise<PublicProject[]> {
    try {
      const sqlString =
          "SELECT id,name,public_tagline,photo_url,public_url,public_category,display_order,featured FROM project WHERE is_published = TRUE AND deleted_at IS NULL ORDER BY display_order NULLS LAST, name",
        sqlQuery = await this.pg.query(sqlString, []);

      if (!sqlQuery) throw new Error("SQL Query error");

      return sqlQuery.rows;
    } catch (error) {
      throw error;
    }
  }
}
