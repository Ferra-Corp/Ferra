import { Database } from "../../Config/Database";
import {
  Staff,
  StaffFilters,
  StaffRepository,
  updateStaffDTO,
} from "./user.types";

export class StaffRepo implements StaffRepository {
  constructor(private pg: Database) {}

  async getStaff(staffId: string): Promise<Staff | null> {
    try {
      const sqlString =
          "SELECT id,email,first_name,last_name,job_title,is_active,created_at,updated_at,deleted_at FROM users WHERE id=$1 AND deleted_at IS NULL",
        sqlQuery = await this.pg.query(sqlString, [staffId]);

      if (!sqlQuery) throw new Error("SQL Query error");

      if (sqlQuery.rowCount === 0) return null;

      return sqlQuery.rows[0];
    } catch (error) {
      throw error;
    }
  }

  async getStaffs(filters?: StaffFilters): Promise<Staff[]> {
    try {
      let conditions: string[] = ["deleted_at IS NULL"],
        values: any[] = [],
        paramIndex: number = 1;

      if (filters?.is_active != undefined) {
        conditions.push(`is_active=$${paramIndex++}`);
        values.push(filters.is_active);
      }

      const sqlString =
          `SELECT id,email,first_name,last_name,job_title,is_active,created_at,updated_at,deleted_at
           FROM users WHERE ${conditions.join(" AND ")} ORDER BY first_name, last_name`,
        sqlQuery = await this.pg.query(sqlString, values);

      if (!sqlQuery) throw new Error("SQL Query error");

      return sqlQuery.rows;
    } catch (error) {
      throw error;
    }
  }

  async getStaffRoles(staffId: string): Promise<string[]> {
    try {
      const sqlString =
          "SELECT r.name FROM user_role ur JOIN role r ON r.id = ur.role_id WHERE ur.user_id=$1 ORDER BY r.name",
        sqlQuery = await this.pg.query(sqlString, [staffId]);

      if (!sqlQuery) throw new Error("SQL Query error");

      return sqlQuery.rows.map((row) => row.name);
    } catch (error) {
      throw error;
    }
  }

  async editStaff(staffId: string, details: updateStaffDTO): Promise<Staff> {
    try {
      let keys: string[] = [],
        values: any[] = [],
        paramIndex: number = 2;

      for (let [key, value] of Object.entries(details)) {
        keys.push(`${key}=$${paramIndex++}`);
        values.push(value);
      }

      const sqlString =
          `UPDATE users SET ${keys.join(", ")}, updated_at=CURRENT_TIMESTAMP
           WHERE id=$1 AND deleted_at IS NULL
           RETURNING id,email,first_name,last_name,job_title,is_active,created_at,updated_at,deleted_at`,
        sqlQuery = await this.pg.query(sqlString, [staffId, ...values]);

      if (!sqlQuery) throw new Error("SQL Query error");

      return sqlQuery.rows[0];
    } catch (error) {
      throw error;
    }
  }

  async deactivateStaff(staffId: string): Promise<Staff> {
    try {
      const sqlString =
          `UPDATE users SET is_active=false, updated_at=CURRENT_TIMESTAMP
           WHERE id=$1 AND deleted_at IS NULL
           RETURNING id,email,first_name,last_name,job_title,is_active,created_at,updated_at,deleted_at`,
        sqlQuery = await this.pg.query(sqlString, [staffId]);

      if (!sqlQuery) throw new Error("SQL Query error");

      return sqlQuery.rows[0];
    } catch (error) {
      throw error;
    }
  }

  async activateStaff(staffId: string): Promise<Staff> {
    try {
      const sqlString =
          `UPDATE users SET is_active=true, updated_at=CURRENT_TIMESTAMP
           WHERE id=$1 AND deleted_at IS NULL
           RETURNING id,email,first_name,last_name,job_title,is_active,created_at,updated_at,deleted_at`,
        sqlQuery = await this.pg.query(sqlString, [staffId]);

      if (!sqlQuery) throw new Error("SQL Query error");

      return sqlQuery.rows[0];
    } catch (error) {
      throw error;
    }
  }

  async deleteStaff(staffId: string): Promise<void> {
    try {
      const sqlString =
          "UPDATE users SET deleted_at=CURRENT_TIMESTAMP WHERE id=$1 AND deleted_at IS NULL",
        sqlQuery = await this.pg.query(sqlString, [staffId]);

      if (!sqlQuery) throw new Error("SQL Query error");
    } catch (error) {
      throw error;
    }
  }
}
