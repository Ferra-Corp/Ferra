"use client"

import { createContext, useCallback, useContext, useState } from "react"
import type {
  StaffFilters,
  StaffWithRoles,
  updateStaffDTO,
} from "@/_lib/Types/user.types"

export type InviteStaffResult = { invite_link: string; email_sent: boolean }

type PortalStaffContextValue = {
  staffList: StaffWithRoles[]
  loading: boolean
  error: string | null
  fetchStaffList: (filters?: StaffFilters) => Promise<void>
  fetchStaff: (id: string) => Promise<StaffWithRoles>
  updateStaff: (id: string, dto: updateStaffDTO) => Promise<StaffWithRoles>
  activateStaff: (id: string) => Promise<StaffWithRoles>
  deactivateStaff: (id: string) => Promise<StaffWithRoles>
  deleteStaff: (id: string) => Promise<void>
  inviteStaff: (email: string, roleId: string) => Promise<InviteStaffResult>
}

const PortalStaffContext = createContext<PortalStaffContextValue | null>(null)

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

export function PortalStaffProvider({
  children,
}: {
  children: React.ReactNode
}) {
  const [staffList, setStaffList] = useState<StaffWithRoles[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchStaffList = useCallback(async (filters?: StaffFilters) => {
    setLoading(true)
    setError(null)

    try {
      const query =
          filters?.is_active != null ? `?is_active=${filters.is_active}` : "",
        list = await apiFetch<StaffWithRoles[]>(`/api/portal/users${query}`)

      setStaffList(list)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load staff")
    } finally {
      setLoading(false)
    }
  }, [])

  const fetchStaff = useCallback(
    (id: string) => apiFetch<StaffWithRoles>(`/api/portal/users/${id}`),
    []
  )

  const updateStaff = useCallback(async (id: string, dto: updateStaffDTO) => {
    const updated = await apiFetch<StaffWithRoles>(`/api/portal/users/${id}`, {
      method: "PATCH",
      body: dto,
    })

    setStaffList((prev) =>
      prev.map((staff) => (staff.id == id ? updated : staff))
    )

    return updated
  }, [])

  const activateStaff = useCallback(async (id: string) => {
    const updated = await apiFetch<StaffWithRoles>(
      `/api/portal/users/${id}/activate`,
      { method: "POST" }
    )

    setStaffList((prev) =>
      prev.map((staff) => (staff.id == id ? updated : staff))
    )

    return updated
  }, [])

  const deactivateStaff = useCallback(async (id: string) => {
    const updated = await apiFetch<StaffWithRoles>(
      `/api/portal/users/${id}/deactivate`,
      { method: "POST" }
    )

    setStaffList((prev) =>
      prev.map((staff) => (staff.id == id ? updated : staff))
    )

    return updated
  }, [])

  const deleteStaff = useCallback(async (id: string) => {
    await apiFetch<void>(`/api/portal/users/${id}`, { method: "DELETE" })

    setStaffList((prev) => prev.filter((staff) => staff.id != id))
  }, [])

  const inviteStaff = useCallback((email: string, roleId: string) => {
    return apiFetch<InviteStaffResult>("/api/portal/invite-staff", {
      method: "POST",
      body: { email, role_id: roleId },
    })
  }, [])

  const value: PortalStaffContextValue = {
    staffList,
    loading,
    error,
    fetchStaffList,
    fetchStaff,
    updateStaff,
    activateStaff,
    deactivateStaff,
    deleteStaff,
    inviteStaff,
  }

  return (
    <PortalStaffContext.Provider value={value}>
      {children}
    </PortalStaffContext.Provider>
  )
}

export function usePortalStaff(): PortalStaffContextValue {
  const context = useContext(PortalStaffContext)

  if (!context)
    throw new Error("usePortalStaff must be used within a PortalStaffProvider")

  return context
}
