"use client"

import { createContext, useCallback, useContext, useState } from "react"
import type { AuditEntry, AuditFilters } from "@/_lib/Types/audit.types"

type AuditContextValue = {
  entries: AuditEntry[]
  loading: boolean
  error: string | null
  fetchEntries: (filters?: AuditFilters) => Promise<void>
  fetchEntry: (id: string) => Promise<AuditEntry>
}

const AuditContext = createContext<AuditContextValue | null>(null)

async function apiFetch<T>(path: string): Promise<T> {
  const response = await fetch(path),
    data = await response.json().catch(() => null)

  if (!response.ok) throw new Error(data?.error ?? "Request failed")

  return data as T
}

export function AuditProvider({ children }: { children: React.ReactNode }) {
  const [entries, setEntries] = useState<AuditEntry[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchEntries = useCallback(async (filters?: AuditFilters) => {
    setLoading(true)
    setError(null)

    try {
      const query = new URLSearchParams()

      for (const [key, value] of Object.entries(filters ?? {})) {
        if (value != null) query.set(key, String(value))
      }

      const queryString = query.size > 0 ? `?${query.toString()}` : "",
        list = await apiFetch<AuditEntry[]>(`/api/portal/audit${queryString}`)

      setEntries(list)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load audit log")
    } finally {
      setLoading(false)
    }
  }, [])

  const fetchEntry = useCallback(
    (id: string) => apiFetch<AuditEntry>(`/api/portal/audit/${id}`),
    []
  )

  const value: AuditContextValue = {
    entries,
    loading,
    error,
    fetchEntries,
    fetchEntry,
  }

  return <AuditContext.Provider value={value}>{children}</AuditContext.Provider>
}

export function useAudit(): AuditContextValue {
  const context = useContext(AuditContext)

  if (!context) throw new Error("useAudit must be used within an AuditProvider")

  return context
}
