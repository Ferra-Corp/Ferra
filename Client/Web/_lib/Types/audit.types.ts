export type AuditActorType = "staff" | "client" | "system"

export type AuditEntry = {
  id: string
  entity_id: string | null
  entity_type: string | null
  action: string | null
  actor_type: AuditActorType | null
  user_id: string | null
  old_values: Record<string, unknown> | null
  new_values: Record<string, unknown> | null
  created_at: string
}

export type AuditFilters = {
  entity_type?: string
  entity_id?: string
  user_id?: string
  action?: string
  actor_type?: AuditActorType
}
