"use client"

import { createContext, useCallback, useContext, useState } from "react"
import type { Proposal, ProposalFilters } from "@/_lib/Types/proposal.types"

type ClientProposalContextValue = {
  proposals: Proposal[]
  loading: boolean
  error: string | null
  fetchProposals: (filters?: ProposalFilters) => Promise<void>
  fetchProposal: (id: string) => Promise<Proposal>
}

const ClientProposalContext = createContext<ClientProposalContextValue | null>(
  null
)

async function apiFetch<T>(path: string): Promise<T> {
  const response = await fetch(path),
    data = await response.json().catch(() => null)

  if (!response.ok) throw new Error(data?.error ?? "Request failed")

  return data as T
}

export function ClientProposalProvider({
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
        list = await apiFetch<Proposal[]>(`/api/client/proposals${queryString}`)

      setProposals(list)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load proposals")
    } finally {
      setLoading(false)
    }
  }, [])

  const fetchProposal = useCallback(
    (id: string) => apiFetch<Proposal>(`/api/client/proposals/${id}`),
    []
  )

  const value: ClientProposalContextValue = {
    proposals,
    loading,
    error,
    fetchProposals,
    fetchProposal,
  }

  return (
    <ClientProposalContext.Provider value={value}>
      {children}
    </ClientProposalContext.Provider>
  )
}

export function useClientProposal(): ClientProposalContextValue {
  const context = useContext(ClientProposalContext)

  if (!context)
    throw new Error(
      "useClientProposal must be used within a ClientProposalProvider"
    )

  return context
}
