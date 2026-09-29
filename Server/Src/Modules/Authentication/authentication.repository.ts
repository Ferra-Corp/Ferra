import { Database } from "../../Config/Database";
import {
  AuthenticationRepository,
  ClientAuthRecord,
  CreateClientAccountDetails,
  CreateStaffAccountDetails,
  StaffAuthRecord,
} from "./authentication.types";

export class AuthenticationRepo implements AuthenticationRepository {
  constructor(private pg: Database) {}

  async findStaffByEmail(email: string): Promise<StaffAuthRecord | null> {
    try {
      const sqlString =
          "SELECT id,email,password_hash,is_active,first_name,last_name,job_title,auth_secret,two_factor_configured,token_version FROM users WHERE email=$1 AND deleted_at IS NULL",
        sqlQuery = await this.pg.query(sqlString, [email]);

      if (!sqlQuery) throw new Error("SQL Query error");

      if (sqlQuery.rowCount === 0) return null;

      return sqlQuery.rows[0];
    } catch (error) {
      throw error;
    }
  }

  async findClientByEmail(email: string): Promise<ClientAuthRecord | null> {
    try {
      const sqlString =
          "SELECT id,email,password_hash,is_active,company_name,contact_name,phone_number,auth_secret,two_factor_configured,token_version FROM client WHERE email=$1 AND deleted_at IS NULL",
        sqlQuery = await this.pg.query(sqlString, [email]);

      if (!sqlQuery) throw new Error("SQL Query error");

      if (sqlQuery.rowCount === 0) return null;

      return sqlQuery.rows[0];
    } catch (error) {
      throw error;
    }
  }

  async findStaffById(id: string): Promise<StaffAuthRecord | null> {
    try {
      const sqlString =
          "SELECT id,email,password_hash,is_active,first_name,last_name,job_title,auth_secret,two_factor_configured,token_version FROM users WHERE id=$1 AND deleted_at IS NULL",
        sqlQuery = await this.pg.query(sqlString, [id]);

      if (!sqlQuery) throw new Error("SQL Query error");

      if (sqlQuery.rowCount === 0) return null;

      return sqlQuery.rows[0];
    } catch (error) {
      throw error;
    }
  }

  async findClientById(id: string): Promise<ClientAuthRecord | null> {
    try {
      const sqlString =
          "SELECT id,email,password_hash,is_active,company_name,contact_name,phone_number,auth_secret,two_factor_configured,token_version FROM client WHERE id=$1 AND deleted_at IS NULL",
        sqlQuery = await this.pg.query(sqlString, [id]);

      if (!sqlQuery) throw new Error("SQL Query error");

      if (sqlQuery.rowCount === 0) return null;

      return sqlQuery.rows[0];
    } catch (error) {
      throw error;
    }
  }

  async getStaffRoles(userId: string): Promise<string[]> {
    try {
      const sqlString =
          "SELECT r.name FROM user_role ur JOIN role r ON r.id = ur.role_id WHERE ur.user_id=$1",
        sqlQuery = await this.pg.query(sqlString, [userId]);

      if (!sqlQuery) throw new Error("SQL Query error");

      return sqlQuery.rows.map((row) => row.name);
    } catch (error) {
      throw error;
    }
  }

  async getStaffPermissions(userId: string): Promise<string[]> {
    try {
      const sqlString =
          `SELECT DISTINCT p.name FROM user_role ur
           JOIN role_permissions rp ON rp.role_id = ur.role_id
           JOIN permission p ON p.id = rp.permission_id
           WHERE ur.user_id=$1`,
        sqlQuery = await this.pg.query(sqlString, [userId]);

      if (!sqlQuery) throw new Error("SQL Query error");

      return sqlQuery.rows.map((row) => row.name);
    } catch (error) {
      throw error;
    }
  }

  async createStaffAccount(
    details: CreateStaffAccountDetails,
  ): Promise<StaffAuthRecord> {
    try {
      const insertUserSql =
          "INSERT INTO users(email,password_hash,first_name,last_name) VALUES($1,$2,$3,$4) RETURNING id,email,password_hash,is_active,first_name,last_name,auth_secret,two_factor_configured,token_version",
        userQuery = await this.pg.query(insertUserSql, [
          details.email,
          details.password_hash,
          details.first_name,
          details.last_name,
        ]);

      if (!userQuery) throw new Error("SQL Query error");

      const newStaff = userQuery.rows[0];

      await this.pg.query(
        "INSERT INTO user_role(user_id,role_id) VALUES($1,$2)",
        [newStaff.id, details.role_id],
      );

      return newStaff;
    } catch (error) {
      throw error;
    }
  }

  async createClientAccount(
    details: CreateClientAccountDetails,
  ): Promise<ClientAuthRecord> {
    try {
      const sqlString =
          "INSERT INTO client(email,password_hash,company_name,contact_name) VALUES($1,$2,$3,$4) RETURNING id,email,password_hash,is_active,company_name,contact_name,auth_secret,two_factor_configured,token_version",
        sqlQuery = await this.pg.query(sqlString, [
          details.email,
          details.password_hash,
          details.company_name,
          details.contact_name,
        ]);

      if (!sqlQuery) throw new Error("SQL Query error");

      return sqlQuery.rows[0];
    } catch (error) {
      throw error;
    }
  }

  async setStaffTwoFactorSecret(userId: string, secret: string): Promise<void> {
    try {
      await this.pg.query("UPDATE users SET auth_secret=$2 WHERE id=$1", [
        userId,
        secret,
      ]);
    } catch (error) {
      throw error;
    }
  }

  async confirmStaffTwoFactor(userId: string): Promise<void> {
    try {
      await this.pg.query(
        "UPDATE users SET two_factor_configured=TRUE WHERE id=$1",
        [userId],
      );
    } catch (error) {
      throw error;
    }
  }

  async disableStaffTwoFactor(userId: string): Promise<void> {
    try {
      await this.pg.query(
        "UPDATE users SET auth_secret=NULL, two_factor_configured=FALSE WHERE id=$1",
        [userId],
      );
    } catch (error) {
      throw error;
    }
  }

  async setClientTwoFactorSecret(
    clientId: string,
    secret: string,
  ): Promise<void> {
    try {
      await this.pg.query("UPDATE client SET auth_secret=$2 WHERE id=$1", [
        clientId,
        secret,
      ]);
    } catch (error) {
      throw error;
    }
  }

  async confirmClientTwoFactor(clientId: string): Promise<void> {
    try {
      await this.pg.query(
        "UPDATE client SET two_factor_configured=TRUE WHERE id=$1",
        [clientId],
      );
    } catch (error) {
      throw error;
    }
  }

  async disableClientTwoFactor(clientId: string): Promise<void> {
    try {
      await this.pg.query(
        "UPDATE client SET auth_secret=NULL, two_factor_configured=FALSE WHERE id=$1",
        [clientId],
      );
    } catch (error) {
      throw error;
    }
  }

  async createRecoveryCodes(
    ownerType: "staff" | "client",
    ownerId: string,
    hashedCodes: string[],
  ): Promise<void> {
    try {
      for (let codeHash of hashedCodes) {
        await this.pg.query(
          "INSERT INTO two_factor_recovery_code(owner_type,owner_id,code_hash) VALUES($1,$2,$3)",
          [ownerType, ownerId, codeHash],
        );
      }
    } catch (error) {
      throw error;
    }
  }

  async getUnusedRecoveryCodes(
    ownerType: "staff" | "client",
    ownerId: string,
  ): Promise<{ id: string; code_hash: string }[]> {
    try {
      const sqlString =
          "SELECT id,code_hash FROM two_factor_recovery_code WHERE owner_type=$1 AND owner_id=$2 AND used_at IS NULL",
        sqlQuery = await this.pg.query(sqlString, [ownerType, ownerId]);

      if (!sqlQuery) throw new Error("SQL Query error");

      return sqlQuery.rows;
    } catch (error) {
      throw error;
    }
  }

  async markRecoveryCodeUsed(id: string): Promise<void> {
    try {
      await this.pg.query(
        "UPDATE two_factor_recovery_code SET used_at=CURRENT_TIMESTAMP WHERE id=$1",
        [id],
      );
    } catch (error) {
      throw error;
    }
  }

  async deleteRecoveryCodes(
    ownerType: "staff" | "client",
    ownerId: string,
  ): Promise<void> {
    try {
      await this.pg.query(
        "DELETE FROM two_factor_recovery_code WHERE owner_type=$1 AND owner_id=$2",
        [ownerType, ownerId],
      );
    } catch (error) {
      throw error;
    }
  }

  async setStaffPasswordHash(
    userId: string,
    passwordHash: string,
  ): Promise<void> {
    try {
      await this.pg.query(
        "UPDATE users SET password_hash=$2, updated_at=CURRENT_TIMESTAMP WHERE id=$1",
        [userId, passwordHash],
      );
    } catch (error) {
      throw error;
    }
  }

  async setClientPasswordHash(
    clientId: string,
    passwordHash: string,
  ): Promise<void> {
    try {
      await this.pg.query(
        "UPDATE client SET password_hash=$2, updated_at=CURRENT_TIMESTAMP WHERE id=$1",
        [clientId, passwordHash],
      );
    } catch (error) {
      throw error;
    }
  }

  async bumpStaffTokenVersion(userId: string): Promise<void> {
    try {
      await this.pg.query(
        "UPDATE users SET token_version = token_version + 1 WHERE id=$1",
        [userId],
      );
    } catch (error) {
      throw error;
    }
  }

  async bumpClientTokenVersion(clientId: string): Promise<void> {
    try {
      await this.pg.query(
        "UPDATE client SET token_version = token_version + 1 WHERE id=$1",
        [clientId],
      );
    } catch (error) {
      throw error;
    }
  }
}
