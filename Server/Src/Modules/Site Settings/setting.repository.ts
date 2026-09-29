import { Database } from "../../Config/Database";
import {
  SiteSetting,
  SiteSettingRepository,
  upsertSiteSettingDTO,
} from "./setting.types";

export class SiteSettingRepo implements SiteSettingRepository {
  constructor(private pg: Database) {}

  async upsertSetting(
    key: string,
    details: upsertSiteSettingDTO,
  ): Promise<SiteSetting> {
    try {
      const sqlString =
          `INSERT INTO site_settings(key,value) VALUES($1,$2)
           ON CONFLICT (key) DO UPDATE SET value=$2, updated_at=CURRENT_TIMESTAMP
           RETURNING *`,
        sqlQuery = await this.pg.query(sqlString, [key, details.value]);

      if (!sqlQuery) throw new Error("SQL Query error");

      return sqlQuery.rows[0];
    } catch (error) {
      throw error;
    }
  }

  async getSetting(key: string): Promise<SiteSetting | null> {
    try {
      const sqlString = "SELECT * FROM site_settings WHERE key=$1",
        sqlQuery = await this.pg.query(sqlString, [key]);

      if (!sqlQuery) throw new Error("SQL Query error");

      if (sqlQuery.rowCount === 0) return null;

      return sqlQuery.rows[0];
    } catch (error) {
      throw error;
    }
  }

  async getSettings(): Promise<SiteSetting[]> {
    try {
      const sqlString = "SELECT * FROM site_settings ORDER BY key",
        sqlQuery = await this.pg.query(sqlString);

      if (!sqlQuery) throw new Error("SQL Query error");

      return sqlQuery.rows;
    } catch (error) {
      throw error;
    }
  }

  async deleteSetting(key: string): Promise<void> {
    try {
      const sqlString = "DELETE FROM site_settings WHERE key=$1",
        sqlQuery = await this.pg.query(sqlString, [key]);

      if (!sqlQuery) throw new Error("SQL Query error");
    } catch (error) {
      throw error;
    }
  }
}
