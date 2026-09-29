import { Database } from "../../Config/Database";
import {
  AuditEntry,
  AuditFilters,
  AuditRepository,
  recordAuditEntryDTO,
} from "./audit.types";

const MAX_ENTRIES = 200;

export class AuditRepo implements AuditRepository {
  constructor(private pg: Database) {}

  async createEntry(details: recordAuditEntryDTO): Promise<AuditEntry> {
    try {
      const sqlString =
          "INSERT INTO audit(entity_id,entity_type,action,actor_type,user_id,old_values,new_values) VALUES($1,$2,$3,$4,$5,$6,$7) RETURNING *",
        sqlQuery = await this.pg.query(sqlString, [
          details.entity_id ?? null,
          details.entity_type,
          details.action,
          details.actor_type ?? "staff",
          details.user_id ?? null,
          details.old_values ?? null,
          details.new_values ?? null,
        ]);

      if (!sqlQuery) throw new Error("SQL Query error");

      return sqlQuery.rows[0];
    } catch (error) {
      throw error;
    }
  }

  async getEntry(entryId: string): Promise<AuditEntry | null> {
    try {
      const sqlString = "SELECT * FROM audit WHERE id=$1",
        sqlQuery = await this.pg.query(sqlString, [entryId]);

      if (!sqlQuery) throw new Error("SQL Query error");

      if (sqlQuery.rowCount === 0) return null;

      return sqlQuery.rows[0];
    } catch (error) {
      throw error;
    }
  }

  async getEntries(filters?: AuditFilters): Promise<AuditEntry[]> {
    try {
      let conditions: string[] = [],
        values: any[] = [],
        paramIndex: number = 1;

      if (filters?.entity_type) {
        conditions.push(`entity_type=$${paramIndex++}`);
        values.push(filters.entity_type);
      }

      if (filters?.entity_id) {
        conditions.push(`entity_id=$${paramIndex++}`);
        values.push(filters.entity_id);
      }

      if (filters?.user_id) {
        conditions.push(`user_id=$${paramIndex++}`);
        values.push(filters.user_id);
      }

      if (filters?.action) {
        conditions.push(`action=$${paramIndex++}`);
        values.push(filters.action);
      }

      if (filters?.actor_type) {
        conditions.push(`actor_type=$${paramIndex++}`);
        values.push(filters.actor_type);
      }

      const whereClause =
          conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "",
        sqlString = `SELECT * FROM audit ${whereClause} ORDER BY created_at DESC LIMIT ${MAX_ENTRIES}`,
        sqlQuery = await this.pg.query(sqlString, values);

      if (!sqlQuery) throw new Error("SQL Query error");

      return sqlQuery.rows;
    } catch (error) {
      throw error;
    }
  }
}
