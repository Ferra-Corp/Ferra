"use client"

import { createContext, useCallback, useContext, useState } from "react"
import type {
  Maintenance,
  MaintenanceFilters,
} from "@/_lib/Types/maintenance.types"

type ClientMaintenanceContextValue = {
  maintenances: Maintenance[]
  loading: boolean
  error: string | null
  fetchMaintenances: (filters?: MaintenanceFilters) => Promise<void>
  fetchMaintenance: (id: string) => Promise<Maintenance>
}

const ClientMaintenanceContext =
  createContext<ClientMaintenanceContextValue | null>(null)

async function apiFetch<T>(path: string): Promise<T> {
  const response = await fetch(path),
    data = await response.json().catch(() => null)

  if (!response.ok) throw new Error(data?.error ?? "Request failed")

  return data as T
}

export function ClientMaintenanceProvider({
  children,
}: {
  children: React.ReactNode
}) {
  const [maintenances, setMaintenances] = useState<Maintenance[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchMaintenances = useCallback(
    async (filters?: MaintenanceFilters) => {
      setLoading(true)
      setError(null)

      try {
        const query = new URLSearchParams()

        for (const [key, value] of Object.entries(filters ?? {})) {
          if (value != null) query.set(key, String(value))
        }

        const queryString = query.size > 0 ? `?${query.toString()}` : "",
          list = await apiFetch<Maintenance[]>(
            `/api/client/maintenance${queryString}`
          )

        setMaintenances(list)
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to load maintenance"
        )
      } finally {
        setLoading(false)
      }
    },
    []
  )

  const fetchMaintenance = useCallback(
    (id: string) => apiFetch<Maintenance>(`/api/client/maintenance/${id}`),
    []
  )

  const value: ClientMaintenanceContextValue = {
    maintenances,
    loading,
    error,
    fetchMaintenances,
    fetchMaintenance,
  }

  return (
    <ClientMaintenanceContext.Provider value={value}>
      {children}
    </ClientMaintenanceContext.Provider>
  )
}

export function useClientMaintenance(): ClientMaintenanceContextValue {
  const context = useContext(ClientMaintenanceContext)

  if (!context)
    throw new Error(
      "useClientMaintenance must be used within a ClientMaintenanceProvider"
    )

  return context
}
