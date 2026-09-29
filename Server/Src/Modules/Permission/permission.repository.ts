import { Database } from "../../Config/Database";
import {
  Permission,
  PermissionRepository,
  createPermissionDTO,
  updatePermissionDTO,
} from "./permission.types";

export class PermissionRepo implements PermissionRepository {
  constructor(private pg: Database) {}

  async createPermission(details: createPermissionDTO): Promise<Permission> {
    try {
      const sqlString =
          "INSERT INTO permission(name,description) VALUES($1,$2) RETURNING *",
        sqlQuery = await this.pg.query(sqlString, [
          details.name,
          details.description,
        ]);

      if (!sqlQuery) throw new Error("SQL Query error");

      return sqlQuery.rows[0];
    } catch (error) {
      throw error;
    }
  }

  async editPermission(
    permissionId: string,
    details: updatePermissionDTO,
  ): Promise<Permission> {
    try {
      let keys: string[] = [],
        values: any[] = [],
        paramIndex: number = 2;

      for (let [key, value] of Object.entries(details)) {
        keys.push(`${key}=$${paramIndex++}`);
        values.push(value);
      }

      const sqlString = `UPDATE permission SET ${keys.join(", ")} WHERE id=$1 RETURNING *`,
        sqlQuery = await this.pg.query(sqlString, [permissionId, ...values]);

      if (!sqlQuery) throw new Error("SQL Query error");

      return sqlQuery.rows[0];
    } catch (error) {
      throw error;
    }
  }

  async getPermission(permissionId: string): Promise<Permission | null> {
    try {
      const sqlString = "SELECT * FROM permission WHERE id=$1",
        sqlQuery = await this.pg.query(sqlString, [permissionId]);

      if (!sqlQuery) throw new Error("SQL Query error");

      if (sqlQuery.rowCount === 0) return null;

      return sqlQuery.rows[0];
    } catch (error) {
      throw error;
    }
  }

  async getPermissions(): Promise<Permission[]> {
    try {
      const sqlString = "SELECT * FROM permission ORDER BY name",
        sqlQuery = await this.pg.query(sqlString);

      if (!sqlQuery) throw new Error("SQL Query error");

      return sqlQuery.rows;
    } catch (error) {
      throw error;
    }
  }

  async deletePermission(permissionId: string): Promise<void> {
    try {
      const sqlString = "DELETE FROM permission WHERE id=$1",
        sqlQuery = await this.pg.query(sqlString, [permissionId]);

      if (!sqlQuery) throw new Error("SQL Query error");
    } catch (error) {
      throw error;
    }
  }
}
