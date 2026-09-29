import { Database } from "../../Config/Database";
import {
  Task,
  TaskFilters,
  TaskRepository,
  createTaskDTO,
  updateTaskDTO,
} from "./task.types";

export class TaskRepo implements TaskRepository {
  constructor(private pg: Database) {}

  async createTask(details: createTaskDTO): Promise<Task> {
    try {
      const sqlString =
          "INSERT INTO task(project_id,assignee_id,title,status,priority,due_date) VALUES($1,$2,$3,$4,$5,$6) RETURNING *",
        sqlQuery = await this.pg.query(sqlString, [
          details.project_id,
          details.assignee_id,
          details.title,
          details.status ?? "todo",
          details.priority ?? "medium",
          details.due_date ?? null,
        ]);

      if (!sqlQuery) throw new Error("SQL Query error");

      return sqlQuery.rows[0];
    } catch (error) {
      throw error;
    }
  }

  async editTask(taskId: string, details: updateTaskDTO): Promise<Task> {
    try {
      let keys: string[] = [],
        values: any[] = [],
        paramIndex: number = 2;

      for (let [key, value] of Object.entries(details)) {
        keys.push(`${key}=$${paramIndex++}`);
        values.push(value);
      }

      const sqlString = `UPDATE task SET ${keys.join(", ")}, updated_at=CURRENT_TIMESTAMP WHERE id=$1 RETURNING *`,
        sqlQuery = await this.pg.query(sqlString, [taskId, ...values]);

      if (!sqlQuery) throw new Error("SQL Query error");

      return sqlQuery.rows[0];
    } catch (error) {
      throw error;
    }
  }

  async getTask(taskId: string): Promise<Task | null> {
    try {
      const sqlString = "SELECT * FROM task WHERE id=$1",
        sqlQuery = await this.pg.query(sqlString, [taskId]);

      if (!sqlQuery) throw new Error("SQL Query error");

      if (sqlQuery.rowCount === 0) return null;

      return sqlQuery.rows[0];
    } catch (error) {
      throw error;
    }
  }

  async getTasks(filters?: TaskFilters): Promise<Task[]> {
    try {
      let conditions: string[] = [],
        values: any[] = [],
        paramIndex: number = 1;

      if (filters?.project_id) {
        conditions.push(`project_id=$${paramIndex++}`);
        values.push(filters.project_id);
      }

      if (filters?.assignee_id) {
        conditions.push(`assignee_id=$${paramIndex++}`);
        values.push(filters.assignee_id);
      }

      if (filters?.status) {
        conditions.push(`status=$${paramIndex++}`);
        values.push(filters.status);
      }

      const whereClause =
          conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "",
        sqlString = `SELECT * FROM task ${whereClause} ORDER BY created_at DESC`,
        sqlQuery = await this.pg.query(sqlString, values);

      if (!sqlQuery) throw new Error("SQL Query error");

      return sqlQuery.rows;
    } catch (error) {
      throw error;
    }
  }

  async deleteTask(taskId: string): Promise<void> {
    try {
      const sqlString = "DELETE FROM task WHERE id=$1",
        sqlQuery = await this.pg.query(sqlString, [taskId]);

      if (!sqlQuery) throw new Error("SQL Query error");
    } catch (error) {
      throw error;
    }
  }
}
