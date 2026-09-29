import { db } from "../../Config/Db";
import { Warning } from "../../Utilities/Logger";
import { AuditRepo } from "./audit.repository";
import { AuditServ } from "./audit.service";
import { recordAuditEntryDTO } from "./audit.types";

export const auditRepo = new AuditRepo(db);
export const auditService = new AuditServ(auditRepo);

export async function recordAudit(details: recordAuditEntryDTO): Promise<void> {
  try {
    await auditService.record(details);
  } catch (error) {
    Warning(`Failed to record audit entry: ${(error as Error).message}`);
  }
}
