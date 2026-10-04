"use client"

import { createContext, useCallback, useContext, useState } from "react"
import type {
  Permission,
  updatePermissionDTO,
} from "@/_lib/Types/permission.types"

type PortalPermissionContextValue = {
  permissions: Permission[]
  loading: boolean
  error: string | null
  fetchPermissions: () => Promise<void>
  fetchPermission: (id: string) => Promise<Permission>
  updatePermission: (
    id: string,
    dto: updatePermissionDTO
  ) => Promise<Permission>
}

const PortalPermissionContext =
  createContext<PortalPermissionContextValue | null>(null)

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

export function PortalPermissionProvider({
  children,
}: {
  children: React.ReactNode
}) {
  const [permissions, setPermissions] = useState<Permission[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchPermissions = useCallback(async () => {
    setLoading(true)
    setError(null)

    try {
      setPermissions(await apiFetch<Permission[]>("/api/portal/permissions"))
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load permissions"
      )
    } finally {
      setLoading(false)
    }
  }, [])

  const fetchPermission = useCallback(
    (id: string) => apiFetch<Permission>(`/api/portal/permissions/${id}`),
    []
  )

  const updatePermission = useCallback(
    async (id: string, dto: updatePermissionDTO) => {
      const updated = await apiFetch<Permission>(
        `/api/portal/permissions/${id}`,
        { method: "PATCH", body: dto }
      )

      setPermissions((prev) =>
        prev.map((permission) => (permission.id == id ? updated : permission))
      )

      return updated
    },
    []
  )

  const value: PortalPermissionContextValue = {
    permissions,
    loading,
    error,
    fetchPermissions,
    fetchPermission,
    updatePermission,
  }

  return (
    <PortalPermissionContext.Provider value={value}>
      {children}
    </PortalPermissionContext.Provider>
  )
}

export function usePortalPermission(): PortalPermissionContextValue {
  const context = useContext(PortalPermissionContext)

  if (!context)
    throw new Error(
      "usePortalPermission must be used within a PortalPermissionProvider"
    )

  return context
}
