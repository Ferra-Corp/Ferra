export type SiteSetting = {
  key: string;
  value: string;
  created_at: string;
  updated_at: string | null;
};

export type upsertSiteSettingDTO = {
  value: string;
};

export interface SiteSettingRepository {
  upsertSetting: (
    key: string,
    details: upsertSiteSettingDTO,
  ) => Promise<SiteSetting>;
  getSetting: (key: string) => Promise<SiteSetting | null>;
  getSettings: () => Promise<SiteSetting[]>;
  deleteSetting: (key: string) => Promise<void>;
}

export interface SiteSettingService {
  upsertSetting: (
    key: string,
    details: upsertSiteSettingDTO,
    actingUserId: string,
  ) => Promise<SiteSetting>;
  getSetting: (key: string) => Promise<SiteSetting>;
  getSettings: () => Promise<SiteSetting[]>;
  deleteSetting: (key: string, actingUserId: string) => Promise<void>;
}
