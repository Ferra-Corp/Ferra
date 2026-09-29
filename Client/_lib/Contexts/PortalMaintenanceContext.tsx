"use client"

import { createContext, useCallback, useContext, useState } from "react"
import type {
  createMaintenanceDTO,
  Maintenance,
  MaintenanceFilters,
  updateMaintenanceDTO,
} from "@/_lib/Types/maintenance.types"

type PortalMaintenanceContextValue = {
  maintenances: Maintenance[]
  loading: boolean
  error: string | null
  fetchMaintenances: (filters?: MaintenanceFilters) => Promise<void>
  fetchMaintenance: (id: string) => Promise<Maintenance>
  createMaintenance: (dto: createMaintenanceDTO) => Promise<Maintenance>
  updateMaintenance: (
    id: string,
    dto: updateMaintenanceDTO
  ) => Promise<Maintenance>
  deleteMaintenance: (id: string) => Promise<void>
}

const PortalMaintenanceContext =
  createContext<PortalMaintenanceContextValue | null>(null)

async function apiFetch<T>(
  path: string,
  options?: { method?: string; body?: unknown }
): Promise<T> {
  const response = await fetch(path, {
      method: options?.method ?? "GET",
      headers:
        options?.body !== undefined
          ? { "Content-Type": "application/json" }
          : undefined,
      body:
        options?.body !== undefined ? JSON.stringify(options.body) : undefined,
    }),
    data = await response.json().catch(() => null)

  if (!response.ok) throw new Error(data?.error ?? "Request failed")

  return data as T
}

export function PortalMaintenanceProvider({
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
            `/api/portal/maintenance${queryString}`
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
    (id: string) => apiFetch<Maintenance>(`/api/portal/maintenance/${id}`),
    []
  )

  const createMaintenance = useCallback(async (dto: createMaintenanceDTO) => {
    const created = await apiFetch<Maintenance>("/api/portal/maintenance", {
      method: "POST",
      body: dto,
    })

    setMaintenances((prev) => [created, ...prev])

    return created
  }, [])

  const updateMaintenance = useCallback(
    async (id: string, dto: updateMaintenanceDTO) => {
      const updated = await apiFetch<Maintenance>(
        `/api/portal/maintenance/${id}`,
        { method: "PATCH", body: dto }
      )

      setMaintenances((prev) =>
        prev.map((maintenance) =>
          maintenance.id == id ? updated : maintenance
        )
      )

      return updated
    },
    []
  )

  const deleteMaintenance = useCallback(async (id: string) => {
    await apiFetch<void>(`/api/portal/maintenance/${id}`, { method: "DELETE" })

    setMaintenances((prev) =>
      prev.filter((maintenance) => maintenance.id != id)
    )
  }, [])

  const value: PortalMaintenanceContextValue = {
    maintenances,
    loading,
    error,
    fetchMaintenances,
    fetchMaintenance,
    createMaintenance,
    updateMaintenance,
    deleteMaintenance,
  }

  return (
    <PortalMaintenanceContext.Provider value={value}>
      {children}
    </PortalMaintenanceContext.Provider>
  )
}

export function usePortalMaintenance(): PortalMaintenanceContextValue {
  const context = useContext(PortalMaintenanceContext)

  if (!context)
    throw new Error(
      "usePortalMaintenance must be used within a PortalMaintenanceProvider"
    )

  return context
}
