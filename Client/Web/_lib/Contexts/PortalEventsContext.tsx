"use client"

import { createContext, useCallback, useContext, useState } from "react"
import type {
  CreateEventDTO,
  EventFilters,
  FerraEvent,
  UpdateEventDTO,
} from "@/_lib/Types/event.types"

type PortalEventsContextValue = {
  events: FerraEvent[]
  loading: boolean
  error: string | null
  fetchEvents: (filters?: EventFilters) => Promise<void>
  createEvent: (dto: CreateEventDTO) => Promise<FerraEvent>
  editEvent: (id: string, dto: UpdateEventDTO) => Promise<FerraEvent>
  deleteEvent: (id: string) => Promise<void>
}

const PortalEventsContext = createContext<PortalEventsContextValue | null>(
  null
)

async function apiFetch<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(path, options),
    data = await response.json().catch(() => null)

  if (!response.ok) throw new Error(data?.error ?? "Request failed")

  return data as T
}

export function PortalEventsProvider({
  children,
}: {
  children: React.ReactNode
}) {
  const [events, setEvents] = useState<FerraEvent[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchEvents = useCallback(async (filters?: EventFilters) => {
    setLoading(true)
    setError(null)

    try {
      const query = new URLSearchParams()

      for (const [key, value] of Object.entries(filters ?? {})) {
        if (value != null) query.set(key, String(value))
      }

      const queryString = query.size > 0 ? `?${query.toString()}` : "",
        list = await apiFetch<FerraEvent[]>(
          `/api/portal/events${queryString}`
        )

      setEvents(list)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load events")
    } finally {
      setLoading(false)
    }
  }, [])

  const createEvent = useCallback(async (dto: CreateEventDTO) => {
    const created = await apiFetch<FerraEvent>("/api/portal/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(dto),
    })

    setEvents((prev) => [created, ...prev])

    return created
  }, [])

  const editEvent = useCallback(async (id: string, dto: UpdateEventDTO) => {
    const updated = await apiFetch<FerraEvent>(`/api/portal/events/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(dto),
    })

    setEvents((prev) => prev.map((e) => (e.id === id ? updated : e)))

    return updated
  }, [])

  const deleteEvent = useCallback(async (id: string) => {
    await apiFetch(`/api/portal/events/${id}`, { method: "DELETE" })

    setEvents((prev) => prev.filter((e) => e.id !== id))
  }, [])

  const value: PortalEventsContextValue = {
    events,
    loading,
    error,
    fetchEvents,
    createEvent,
    editEvent,
    deleteEvent,
  }

  return (
    <PortalEventsContext.Provider value={value}>
      {children}
    </PortalEventsContext.Provider>
  )
}

export function usePortalEvents(): PortalEventsContextValue {
  const context = useContext(PortalEventsContext)

  if (!context)
    throw new Error("usePortalEvents must be used within a PortalEventsProvider")

  return context
}
