export type AuditActorType = "staff" | "client" | "system";

export type AuditEntry = {
  id: string;
  entity_id: string | null;
  entity_type: string | null;
  action: string | null;
  actor_type: AuditActorType | null;
  user_id: string | null;
  old_values: Record<string, unknown> | null;
  new_values: Record<string, unknown> | null;
  created_at: string;
};

export type recordAuditEntryDTO = {
  entity_type: string;
  action: string;
  entity_id?: string | null;
  user_id?: string | null;
  // Almost every caller is a staff-only route; only Client's self-edit path
  // can be a client actor, so this defaults to "staff" when omitted.
  actor_type?: AuditActorType;
  old_values?: Record<string, unknown> | null;
  new_values?: Record<string, unknown> | null;
};

export type AuditFilters = {
  entity_type?: string;
  entity_id?: string;
  user_id?: string;
  action?: string;
  actor_type?: AuditActorType;
};

export interface AuditRepository {
  createEntry: (details: recordAuditEntryDTO) => Promise<AuditEntry>;
  getEntry: (entryId: string) => Promise<AuditEntry | null>;
  getEntries: (filters?: AuditFilters) => Promise<AuditEntry[]>;
}

export interface AuditService {
  record: (details: recordAuditEntryDTO) => Promise<AuditEntry>;
  getEntry: (entryId: string) => Promise<AuditEntry>;
  getEntries: (filters?: AuditFilters) => Promise<AuditEntry[]>;
}
