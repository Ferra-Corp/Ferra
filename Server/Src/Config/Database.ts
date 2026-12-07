import pg, { Pool, QueryResult } from "pg";
import { DATABASE_URL } from "./Env";
import { Warning } from "../Utilities/Logger";

if (!DATABASE_URL || DATABASE_URL.length <= 0)
  throw new Error("Database url must be provided");

export class Database {
  pool: Pool;

  constructor(dbUrl: string) {
    this.pool = new pg.Pool({
      connectionString: dbUrl,
    });

    // An idle client dropping (e.g. Postgres restarting) emits "error" on the
    // pool; with no listener that's an uncaught exception.
    this.pool.on("error", (error) =>
      Warning(`Idle Postgres client error: ${error.message}`),
    );
  }

  // Each call is a single statement, which Postgres already runs atomically,
  // so there's no BEGIN/COMMIT around it. Those added two extra round trips
  // per query and held the pooled connection three times as long.
  async query(query: string, params?: any[]): Promise<QueryResult<any>> {
    return this.pool.query(query, params);
  }

  async close() {
    await this.pool.end();
  }
}
