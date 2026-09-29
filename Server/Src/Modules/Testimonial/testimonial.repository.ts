import { Database } from "../../Config/Database";
import {
  Testimonial,
  TestimonialFilters,
  TestimonialRepository,
  createTestimonialDTO,
  updateTestimonialDTO,
} from "./testimonial.types";

export class TestimonialRepo implements TestimonialRepository {
  constructor(private pg: Database) {}

  async createTestimonial(
    details: createTestimonialDTO,
  ): Promise<Testimonial> {
    try {
      const sqlString =
          "INSERT INTO testimonial(name,company,profile_url,quote,rating,attribution,display_order,is_published) VALUES($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *",
        sqlQuery = await this.pg.query(sqlString, [
          details.name,
          details.company ?? null,
          details.profile_url ?? null,
          details.quote,
          details.rating,
          details.attribution ?? null,
          details.display_order ?? null,
          details.is_published ?? true,
        ]);

      if (!sqlQuery) throw new Error("SQL Query error");

      return sqlQuery.rows[0];
    } catch (error) {
      throw error;
    }
  }

  async editTestimonial(
    testimonialId: string,
    details: updateTestimonialDTO,
  ): Promise<Testimonial> {
    try {
      let keys: string[] = [],
        values: any[] = [],
        paramIndex: number = 2;

      for (let [key, value] of Object.entries(details)) {
        keys.push(`${key}=$${paramIndex++}`);
        values.push(value);
      }

      const sqlString = `UPDATE testimonial SET ${keys.join(", ")}, updated_at=CURRENT_TIMESTAMP WHERE id=$1 RETURNING *`,
        sqlQuery = await this.pg.query(sqlString, [testimonialId, ...values]);

      if (!sqlQuery) throw new Error("SQL Query error");

      return sqlQuery.rows[0];
    } catch (error) {
      throw error;
    }
  }

  async getTestimonial(testimonialId: string): Promise<Testimonial | null> {
    try {
      const sqlString = "SELECT * FROM testimonial WHERE id=$1",
        sqlQuery = await this.pg.query(sqlString, [testimonialId]);

      if (!sqlQuery) throw new Error("SQL Query error");

      if (sqlQuery.rowCount === 0) return null;

      return sqlQuery.rows[0];
    } catch (error) {
      throw error;
    }
  }

  async getTestimonials(filters?: TestimonialFilters): Promise<Testimonial[]> {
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
        sqlString = `SELECT * FROM testimonial ${whereClause} ORDER BY display_order NULLS LAST, name`,
        sqlQuery = await this.pg.query(sqlString, values);

      if (!sqlQuery) throw new Error("SQL Query error");

      return sqlQuery.rows;
    } catch (error) {
      throw error;
    }
  }

  async deleteTestimonial(testimonialId: string): Promise<void> {
    try {
      const sqlString = "DELETE FROM testimonial WHERE id=$1",
        sqlQuery = await this.pg.query(sqlString, [testimonialId]);

      if (!sqlQuery) throw new Error("SQL Query error");
    } catch (error) {
      throw error;
    }
  }
}
