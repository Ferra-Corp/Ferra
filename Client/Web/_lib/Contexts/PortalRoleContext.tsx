"use client"

import { createContext, useCallback, useContext, useState } from "react"
import type {
  createRoleDTO,
  RoleUser,
  RoleWithPermissions,
  updateRoleDTO,
} from "@/_lib/Types/role.types"

type PortalRoleContextValue = {
  roles: RoleWithPermissions[]
  loading: boolean
  error: string | null
  fetchRoles: () => Promise<void>
  fetchRole: (id: string) => Promise<RoleWithPermissions>
  createRole: (dto: createRoleDTO) => Promise<RoleWithPermissions>
  updateRole: (id: string, dto: updateRoleDTO) => Promise<RoleWithPermissions>
  deleteRole: (id: string) => Promise<void>
  attachPermission: (
    roleId: string,
    permissionId: string
  ) => Promise<RoleWithPermissions>
  detachPermission: (
    roleId: string,
    permissionId: string
  ) => Promise<RoleWithPermissions>
  fetchUsersForRole: (roleId: string) => Promise<RoleUser[]>
  assignUserToRole: (roleId: string, userId: string) => Promise<void>
  removeUserFromRole: (roleId: string, userId: string) => Promise<void>
}

const PortalRoleContext = createContext<PortalRoleContextValue | null>(null)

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

export function PortalRoleProvider({
  children,
}: {
  children: React.ReactNode
}) {
  const [roles, setRoles] = useState<RoleWithPermissions[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchRoles = useCallback(async () => {
    setLoading(true)
    setError(null)

    try {
      setRoles(await apiFetch<RoleWithPermissions[]>("/api/portal/roles"))
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load roles")
    } finally {
      setLoading(false)
    }
  }, [])

  const fetchRole = useCallback(
    (id: string) => apiFetch<RoleWithPermissions>(`/api/portal/roles/${id}`),
    []
  )

  const createRole = useCallback(async (dto: createRoleDTO) => {
    const created = await apiFetch<RoleWithPermissions>("/api/portal/roles", {
      method: "POST",
      body: dto,
    })

    setRoles((prev) => [...prev, created])

    return created
  }, [])

  const updateRole = useCallback(async (id: string, dto: updateRoleDTO) => {
    const updated = await apiFetch<RoleWithPermissions>(
      `/api/portal/roles/${id}`,
      { method: "PATCH", body: dto }
    )

    setRoles((prev) => prev.map((role) => (role.id == id ? updated : role)))

    return updated
  }, [])

  const deleteRole = useCallback(async (id: string) => {
    await apiFetch<void>(`/api/portal/roles/${id}`, { method: "DELETE" })

    setRoles((prev) => prev.filter((role) => role.id != id))
  }, [])

  const attachPermission = useCallback(
    async (roleId: string, permissionId: string) => {
      const updated = await apiFetch<RoleWithPermissions>(
        `/api/portal/roles/${roleId}/permissions`,
        { method: "POST", body: { permission_id: permissionId } }
      )

      setRoles((prev) =>
        prev.map((role) => (role.id == roleId ? updated : role))
      )

      return updated
    },
    []
  )

  const detachPermission = useCallback(
    async (roleId: string, permissionId: string) => {
      const updated = await apiFetch<RoleWithPermissions>(
        `/api/portal/roles/${roleId}/permissions/${permissionId}`,
        { method: "DELETE" }
      )

      setRoles((prev) =>
        prev.map((role) => (role.id == roleId ? updated : role))
      )

      return updated
    },
    []
  )

  const fetchUsersForRole = useCallback(
    (roleId: string) =>
      apiFetch<RoleUser[]>(`/api/portal/roles/${roleId}/users`),
    []
  )

  const assignUserToRole = useCallback(
    (roleId: string, userId: string) =>
      apiFetch<void>(`/api/portal/roles/${roleId}/users`, {
        method: "POST",
        body: { user_id: userId },
      }),
    []
  )

  const removeUserFromRole = useCallback(
    (roleId: string, userId: string) =>
      apiFetch<void>(`/api/portal/roles/${roleId}/users/${userId}`, {
        method: "DELETE",
      }),
    []
  )

  const value: PortalRoleContextValue = {
    roles,
    loading,
    error,
    fetchRoles,
    fetchRole,
    createRole,
    updateRole,
    deleteRole,
    attachPermission,
    detachPermission,
    fetchUsersForRole,
    assignUserToRole,
    removeUserFromRole,
  }

  return (
    <PortalRoleContext.Provider value={value}>
      {children}
    </PortalRoleContext.Provider>
  )
}

export function usePortalRole(): PortalRoleContextValue {
  const context = useContext(PortalRoleContext)

  if (!context)
    throw new Error("usePortalRole must be used within a PortalRoleProvider")

  return context
}
