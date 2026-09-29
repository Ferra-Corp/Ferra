import { ServiceError } from "../../Utilities/Http";
import {
  AuditEntry,
  AuditFilters,
  AuditRepository,
  AuditService,
  recordAuditEntryDTO,
} from "./audit.types";

export class AuditServ implements AuditService {
  constructor(private repo: AuditRepository) {}

  async record(details: recordAuditEntryDTO): Promise<AuditEntry> {
    try {
      if (!details?.entity_type || !details?.action)
        throw new ServiceError("entity_type and action must be provided", 400);

      return await this.repo.createEntry(details);
    } catch (error) {
      throw error;
    }
  }

  async getEntry(entryId: string): Promise<AuditEntry> {
    try {
      if (!entryId) throw new ServiceError("Audit entry id must be provided", 400);

      const entry = await this.repo.getEntry(entryId);

      if (!entry) throw new ServiceError("Audit entry not found", 404);

      return entry;
    } catch (error) {
      throw error;
    }
  }

  async getEntries(filters?: AuditFilters): Promise<AuditEntry[]> {
    try {
      return await this.repo.getEntries(filters);
    } catch (error) {
      throw error;
    }
  }
}
