import pg, { Pool, QueryResult } from "pg";
import { DATABASE_URL } from "./Env";

if (!DATABASE_URL || DATABASE_URL.length <= 0)
  throw new Error("Database url must be provided");

export class Database {
  pool: Pool;

  constructor(dbUrl: string) {
    this.pool = new pg.Pool({
      connectionString: dbUrl,
    });
  }

  async query(query: string, params?: any[]): Promise<QueryResult<any>> {
    const client = await this.pool.connect();

    try {
      await client.query("BEGIN");

      const sqlQuery = await client.query(query, params);

      await client.query("COMMIT");

      return sqlQuery;
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  }

  async close() {
    await this.pool.end();
  }
}
