export type EventPriority =
  | "negligible"
  | "low"
  | "moderate"
  | "high"
  | "critical"

// Named FerraEvent, not Event — "Event" would shadow the global DOM type.
export type FerraEvent = {
  id: string
  title: string
  description: string
  initiator: string
  priority: EventPriority
  event_date: string
  created_at: string
  updated_at: string | null
}

export type CreateEventDTO = {
  title: string
  description: string
  priority: EventPriority
  event_date: string
}

export type UpdateEventDTO = Partial<CreateEventDTO>

export type EventFilters = {
  from?: string
  to?: string
  priority?: EventPriority
}
