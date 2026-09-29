import { Database } from "../../../../Config/Database";
import {
  Maintenance,
  MaintenanceFilters,
  MaintenanceRepository,
  createMaintenanceDTO,
  updateMaintenanceDTO,
} from "./maintenance.types";

export class MaintenanceRepo implements MaintenanceRepository {
  constructor(private pg: Database) {}

  async createMaintenance(
    details: createMaintenanceDTO,
  ): Promise<Maintenance> {
    try {
      const sqlString =
          "INSERT INTO maintenance(client_id,project_id,title,period_start,period_end,status,description) VALUES($1,$2,$3,$4,$5,$6,$7) RETURNING *",
        sqlQuery = await this.pg.query(sqlString, [
          details.client_id,
          details.project_id ?? null,
          details.title,
          details.period_start,
          details.period_end,
          details.status ?? "active",
          details.description ?? null,
        ]);

      if (!sqlQuery) throw new Error("SQL Query error");

      return sqlQuery.rows[0];
    } catch (error) {
      throw error;
    }
  }

  async editMaintenance(
    maintenanceId: string,
    details: updateMaintenanceDTO,
  ): Promise<Maintenance> {
    try {
      let keys: string[] = [],
        values: any[] = [],
        paramIndex: number = 2;

      for (let [key, value] of Object.entries(details)) {
        keys.push(`${key}=$${paramIndex++}`);
        values.push(value);
      }

      const sqlString = `UPDATE maintenance SET ${keys.join(", ")}, updated_at=CURRENT_TIMESTAMP WHERE id=$1 AND deleted_at IS NULL RETURNING *`,
        sqlQuery = await this.pg.query(sqlString, [maintenanceId, ...values]);

      if (!sqlQuery) throw new Error("SQL Query error");

      return sqlQuery.rows[0];
    } catch (error) {
      throw error;
    }
  }

  async getMaintenance(maintenanceId: string): Promise<Maintenance | null> {
    try {
      const sqlString =
          "SELECT * FROM maintenance WHERE id=$1 AND deleted_at IS NULL",
        sqlQuery = await this.pg.query(sqlString, [maintenanceId]);

      if (!sqlQuery) throw new Error("SQL Query error");

      if (sqlQuery.rowCount === 0) return null;

      return sqlQuery.rows[0];
    } catch (error) {
      throw error;
    }
  }

  async getMaintenances(filters?: MaintenanceFilters): Promise<Maintenance[]> {
    try {
      let conditions: string[] = ["deleted_at IS NULL"],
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

      const sqlString = `SELECT * FROM maintenance WHERE ${conditions.join(" AND ")} ORDER BY created_at DESC`,
        sqlQuery = await this.pg.query(sqlString, values);

      if (!sqlQuery) throw new Error("SQL Query error");

      return sqlQuery.rows;
    } catch (error) {
      throw error;
    }
  }

  async deleteMaintenance(maintenanceId: string): Promise<void> {
    try {
      const sqlString =
          "UPDATE maintenance SET deleted_at=CURRENT_TIMESTAMP WHERE id=$1 AND deleted_at IS NULL",
        sqlQuery = await this.pg.query(sqlString, [maintenanceId]);

      if (!sqlQuery) throw new Error("SQL Query error");
    } catch (error) {
      throw error;
    }
  }
}
