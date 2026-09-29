"use client"

import { createContext, useCallback, useContext, useState } from "react"
import type { AuditEntry, AuditFilters } from "@/_lib/Types/audit.types"

type PortalAuditContextValue = {
  entries: AuditEntry[]
  loading: boolean
  error: string | null
  fetchEntries: (filters?: AuditFilters) => Promise<void>
}

const PortalAuditContext = createContext<PortalAuditContextValue | null>(null)

export function PortalAuditProvider({
  children,
}: {
  children: React.ReactNode
}) {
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
        response = await fetch(`/api/portal/audit${queryString}`),
        data = await response.json().catch(() => null)

      if (!response.ok) throw new Error(data?.error ?? "Request failed")

      setEntries(data as AuditEntry[])
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load audit log")
    } finally {
      setLoading(false)
    }
  }, [])

  const value: PortalAuditContextValue = {
    entries,
    loading,
    error,
    fetchEntries,
  }

  return (
    <PortalAuditContext.Provider value={value}>
      {children}
    </PortalAuditContext.Provider>
  )
}

export function usePortalAudit(): PortalAuditContextValue {
  const context = useContext(PortalAuditContext)

  if (!context)
    throw new Error("usePortalAudit must be used within a PortalAuditProvider")

  return context
}
