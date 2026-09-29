import { recordAudit } from "../Audit/audit.instance";
import { ServiceError } from "../../Utilities/Http";
import {
  SiteSetting,
  SiteSettingRepository,
  SiteSettingService,
  upsertSiteSettingDTO,
} from "./setting.types";

export class SiteSettingServ implements SiteSettingService {
  constructor(private repo: SiteSettingRepository) {}

  async upsertSetting(
    key: string,
    details: upsertSiteSettingDTO,
    actingUserId: string,
  ): Promise<SiteSetting> {
    try {
      if (!key) throw new ServiceError("Setting key must be provided", 400);

      if (!details || details.value == null || details.value == undefined)
        throw new ServiceError("value must be provided", 400);

      const previous = await this.repo.getSetting(key);

      const updated = await this.repo.upsertSetting(key, details);

      await recordAudit({
        entity_type: "site_setting",
        entity_id: key,
        action: previous ? "update" : "create",
        user_id: actingUserId,
        old_values: previous ? { value: previous.value } : null,
        new_values: { value: details.value },
      });

      return updated;
    } catch (error) {
      throw error;
    }
  }

  async getSetting(key: string): Promise<SiteSetting> {
    try {
      if (!key) throw new ServiceError("Setting key must be provided", 400);

      const setting = await this.repo.getSetting(key);

      if (!setting) throw new ServiceError("Setting not found", 404);

      return setting;
    } catch (error) {
      throw error;
    }
  }

  async getSettings(): Promise<SiteSetting[]> {
    try {
      return await this.repo.getSettings();
    } catch (error) {
      throw error;
    }
  }

  async deleteSetting(key: string, actingUserId: string): Promise<void> {
    try {
      if (!key) throw new ServiceError("Setting key must be provided", 400);

      const current = await this.repo.getSetting(key);

      if (!current) throw new ServiceError("Setting not found", 404);

      await this.repo.deleteSetting(key);

      await recordAudit({
        entity_type: "site_setting",
        entity_id: key,
        action: "delete",
        user_id: actingUserId,
        old_values: { value: current.value },
      });
    } catch (error) {
      throw error;
    }
  }
}
