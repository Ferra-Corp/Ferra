import { Database } from "../../Config/Database";
import {
  Role,
  RoleRepository,
  RoleUser,
  createRoleDTO,
  updateRoleDTO,
} from "./role.types";

export class RoleRepo implements RoleRepository {
  constructor(private pg: Database) {}

  async createRole(details: createRoleDTO): Promise<Role> {
    try {
      const sqlString =
          "INSERT INTO role(name,group_name,description) VALUES($1,$2,$3) RETURNING *",
        sqlQuery = await this.pg.query(sqlString, [
          details.name,
          details.group_name,
          details.description,
        ]);

      if (!sqlQuery) throw new Error("SQL Query error");

      return sqlQuery.rows[0];
    } catch (error) {
      throw error;
    }
  }

  async editRole(roleId: string, details: updateRoleDTO): Promise<Role> {
    try {
      let keys: string[] = [],
        values: any[] = [],
        paramIndex: number = 2;

      for (let [key, value] of Object.entries(details)) {
        keys.push(`${key}=$${paramIndex++}`);
        values.push(value);
      }

      const sqlString = `UPDATE role SET ${keys.join(", ")}, updated_at=CURRENT_TIMESTAMP WHERE id=$1 RETURNING *`,
        sqlQuery = await this.pg.query(sqlString, [roleId, ...values]);

      if (!sqlQuery) throw new Error("SQL Query error");

      return sqlQuery.rows[0];
    } catch (error) {
      throw error;
    }
  }

  async getRole(roleId: string): Promise<Role | null> {
    try {
      const sqlString = "SELECT * FROM role WHERE id=$1",
        sqlQuery = await this.pg.query(sqlString, [roleId]);

      if (!sqlQuery) throw new Error("SQL Query error");

      if (sqlQuery.rowCount === 0) return null;

      return sqlQuery.rows[0];
    } catch (error) {
      throw error;
    }
  }

  async getRoles(): Promise<Role[]> {
    try {
      const sqlString = "SELECT * FROM role ORDER BY name",
        sqlQuery = await this.pg.query(sqlString);

      if (!sqlQuery) throw new Error("SQL Query error");

      return sqlQuery.rows;
    } catch (error) {
      throw error;
    }
  }

  async deleteRole(roleId: string): Promise<void> {
    try {
      const sqlString = "DELETE FROM role WHERE id=$1",
        sqlQuery = await this.pg.query(sqlString, [roleId]);

      if (!sqlQuery) throw new Error("SQL Query error");
    } catch (error) {
      throw error;
    }
  }

  async getRolePermissions(roleId: string): Promise<string[]> {
    try {
      const sqlString =
          `SELECT DISTINCT p.name FROM role_permissions rp
           JOIN permission p ON p.id = rp.permission_id
           WHERE rp.role_id=$1 ORDER BY p.name`,
        sqlQuery = await this.pg.query(sqlString, [roleId]);

      if (!sqlQuery) throw new Error("SQL Query error");

      return sqlQuery.rows.map((row) => row.name);
    } catch (error) {
      throw error;
    }
  }

  async roleInUse(roleId: string): Promise<boolean> {
    try {
      const sqlString = "SELECT 1 FROM user_role WHERE role_id=$1 LIMIT 1",
        sqlQuery = await this.pg.query(sqlString, [roleId]);

      if (!sqlQuery) throw new Error("SQL Query error");

      return (sqlQuery.rowCount ?? 0) > 0;
    } catch (error) {
      throw error;
    }
  }

  async permissionExists(permissionId: string): Promise<boolean> {
    try {
      const sqlString = "SELECT 1 FROM permission WHERE id=$1",
        sqlQuery = await this.pg.query(sqlString, [permissionId]);

      if (!sqlQuery) throw new Error("SQL Query error");

      return (sqlQuery.rowCount ?? 0) > 0;
    } catch (error) {
      throw error;
    }
  }

  async findRolePermission(
    roleId: string,
    permissionId: string,
  ): Promise<boolean> {
    try {
      const sqlString =
          "SELECT 1 FROM role_permissions WHERE role_id=$1 AND permission_id=$2",
        sqlQuery = await this.pg.query(sqlString, [roleId, permissionId]);

      if (!sqlQuery) throw new Error("SQL Query error");

      return (sqlQuery.rowCount ?? 0) > 0;
    } catch (error) {
      throw error;
    }
  }

  async attachPermission(roleId: string, permissionId: string): Promise<void> {
    try {
      const sqlString =
          "INSERT INTO role_permissions(role_id,permission_id) VALUES($1,$2)",
        sqlQuery = await this.pg.query(sqlString, [roleId, permissionId]);

      if (!sqlQuery) throw new Error("SQL Query error");
    } catch (error) {
      throw error;
    }
  }

  async detachPermission(roleId: string, permissionId: string): Promise<void> {
    try {
      const sqlString =
          "DELETE FROM role_permissions WHERE role_id=$1 AND permission_id=$2",
        sqlQuery = await this.pg.query(sqlString, [roleId, permissionId]);

      if (!sqlQuery) throw new Error("SQL Query error");
    } catch (error) {
      throw error;
    }
  }

  async userExists(userId: string): Promise<boolean> {
    try {
      const sqlString =
          "SELECT 1 FROM users WHERE id=$1 AND deleted_at IS NULL",
        sqlQuery = await this.pg.query(sqlString, [userId]);

      if (!sqlQuery) throw new Error("SQL Query error");

      return (sqlQuery.rowCount ?? 0) > 0;
    } catch (error) {
      throw error;
    }
  }

  async findUserRole(userId: string, roleId: string): Promise<boolean> {
    try {
      const sqlString =
          "SELECT 1 FROM user_role WHERE user_id=$1 AND role_id=$2",
        sqlQuery = await this.pg.query(sqlString, [userId, roleId]);

      if (!sqlQuery) throw new Error("SQL Query error");

      return (sqlQuery.rowCount ?? 0) > 0;
    } catch (error) {
      throw error;
    }
  }

  async assignUserRole(userId: string, roleId: string): Promise<void> {
    try {
      const sqlString =
          "INSERT INTO user_role(user_id,role_id) VALUES($1,$2)",
        sqlQuery = await this.pg.query(sqlString, [userId, roleId]);

      if (!sqlQuery) throw new Error("SQL Query error");
    } catch (error) {
      throw error;
    }
  }

  async removeUserRole(userId: string, roleId: string): Promise<void> {
    try {
      const sqlString =
          "DELETE FROM user_role WHERE user_id=$1 AND role_id=$2",
        sqlQuery = await this.pg.query(sqlString, [userId, roleId]);

      if (!sqlQuery) throw new Error("SQL Query error");
    } catch (error) {
      throw error;
    }
  }

  async getUsersForRole(roleId: string): Promise<RoleUser[]> {
    try {
      const sqlString =
          `SELECT u.id, u.email, u.first_name, u.last_name
           FROM user_role ur JOIN users u ON u.id = ur.user_id
           WHERE ur.role_id=$1 AND u.deleted_at IS NULL`,
        sqlQuery = await this.pg.query(sqlString, [roleId]);

      if (!sqlQuery) throw new Error("SQL Query error");

      return sqlQuery.rows;
    } catch (error) {
      throw error;
    }
  }
}
