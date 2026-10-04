"use client"

import { createContext, useCallback, useContext, useState } from "react"
import type {
  createTeamMemberDTO,
  TeamMember,
  updateTeamMemberDTO,
} from "@/_lib/Types/team.types"

type PortalTeamContextValue = {
  members: TeamMember[]
  loading: boolean
  error: string | null
  fetchMembers: () => Promise<void>
  createMember: (dto: createTeamMemberDTO) => Promise<TeamMember>
  updateMember: (id: string, dto: updateTeamMemberDTO) => Promise<TeamMember>
  deleteMember: (id: string) => Promise<void>
}

const PortalTeamContext = createContext<PortalTeamContextValue | null>(null)

async function apiFetch<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(path, options),
    data = await response.json().catch(() => null)

  if (!response.ok) throw new Error(data?.error ?? "Request failed")

  return data as T
}

export function PortalTeamProvider({
  children,
}: {
  children: React.ReactNode
}) {
  const [members, setMembers] = useState<TeamMember[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchMembers = useCallback(async () => {
    setLoading(true)
    setError(null)

    try {
      setMembers(await apiFetch<TeamMember[]>("/api/portal/team"))
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load team")
    } finally {
      setLoading(false)
    }
  }, [])

  const createMember = useCallback(async (dto: createTeamMemberDTO) => {
    const created = await apiFetch<TeamMember>("/api/portal/team", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(dto),
    })

    setMembers((prev) => [...prev, created])

    return created
  }, [])

  const updateMember = useCallback(
    async (id: string, dto: updateTeamMemberDTO) => {
      const updated = await apiFetch<TeamMember>(`/api/portal/team/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(dto),
      })

      setMembers((prev) =>
        prev.map((member) => (member.id === id ? updated : member))
      )

      return updated
    },
    []
  )

  const deleteMember = useCallback(async (id: string) => {
    await apiFetch(`/api/portal/team/${id}`, { method: "DELETE" })

    setMembers((prev) => prev.filter((member) => member.id !== id))
  }, [])

  const value: PortalTeamContextValue = {
    members,
    loading,
    error,
    fetchMembers,
    createMember,
    updateMember,
    deleteMember,
  }

  return (
    <PortalTeamContext.Provider value={value}>
      {children}
    </PortalTeamContext.Provider>
  )
}

export function usePortalTeam(): PortalTeamContextValue {
  const context = useContext(PortalTeamContext)

  if (!context)
    throw new Error("usePortalTeam must be used within a PortalTeamProvider")

  return context
}
