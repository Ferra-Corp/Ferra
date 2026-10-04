"use client"

import { createContext, useCallback, useContext, useState } from "react"
import type {
  createProposalDTO,
  Proposal,
  ProposalFilters,
  updateProposalDTO,
} from "@/_lib/Types/proposal.types"

type PortalProposalContextValue = {
  proposals: Proposal[]
  loading: boolean
  error: string | null
  fetchProposals: (filters?: ProposalFilters) => Promise<void>
  fetchProposal: (id: string) => Promise<Proposal>
  createProposal: (dto: createProposalDTO) => Promise<Proposal>
  updateProposal: (id: string, dto: updateProposalDTO) => Promise<Proposal>
  deleteProposal: (id: string) => Promise<void>
}

const PortalProposalContext = createContext<PortalProposalContextValue | null>(
  null
)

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

export function PortalProposalProvider({
  children,
}: {
  children: React.ReactNode
}) {
  const [proposals, setProposals] = useState<Proposal[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchProposals = useCallback(async (filters?: ProposalFilters) => {
    setLoading(true)
    setError(null)

    try {
      const query = new URLSearchParams()

      for (const [key, value] of Object.entries(filters ?? {})) {
        if (value != null) query.set(key, String(value))
      }

      const queryString = query.size > 0 ? `?${query.toString()}` : "",
        list = await apiFetch<Proposal[]>(`/api/portal/proposals${queryString}`)

      setProposals(list)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load proposals")
    } finally {
      setLoading(false)
    }
  }, [])

  const fetchProposal = useCallback(
    (id: string) => apiFetch<Proposal>(`/api/portal/proposals/${id}`),
    []
  )

  const createProposal = useCallback(async (dto: createProposalDTO) => {
    const created = await apiFetch<Proposal>("/api/portal/proposals", {
      method: "POST",
      body: dto,
    })

    setProposals((prev) => [created, ...prev])

    return created
  }, [])

  const updateProposal = useCallback(
    async (id: string, dto: updateProposalDTO) => {
      const updated = await apiFetch<Proposal>(`/api/portal/proposals/${id}`, {
        method: "PATCH",
        body: dto,
      })

      setProposals((prev) =>
        prev.map((proposal) => (proposal.id == id ? updated : proposal))
      )

      return updated
    },
    []
  )

  const deleteProposal = useCallback(async (id: string) => {
    await apiFetch<void>(`/api/portal/proposals/${id}`, { method: "DELETE" })

    setProposals((prev) => prev.filter((proposal) => proposal.id != id))
  }, [])

  const value: PortalProposalContextValue = {
    proposals,
    loading,
    error,
    fetchProposals,
    fetchProposal,
    createProposal,
    updateProposal,
    deleteProposal,
  }

  return (
    <PortalProposalContext.Provider value={value}>
      {children}
    </PortalProposalContext.Provider>
  )
}

export function usePortalProposal(): PortalProposalContextValue {
  const context = useContext(PortalProposalContext)

  if (!context)
    throw new Error(
      "usePortalProposal must be used within a PortalProposalProvider"
    )

  return context
}
