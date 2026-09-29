"use client"

import { createContext, useCallback, useContext, useState } from "react"
import type {
  Client,
  ClientFilters,
  updateClientDTO,
} from "@/_lib/Types/client.types"

export type InviteClientResult = { invite_link: string; email_sent: boolean }

type PortalClientContextValue = {
  clients: Client[]
  loading: boolean
  error: string | null
  fetchClients: (filters?: ClientFilters) => Promise<void>
  fetchClient: (id: string) => Promise<Client>
  updateClient: (id: string, dto: updateClientDTO) => Promise<Client>
  activateClient: (id: string) => Promise<Client>
  deactivateClient: (id: string) => Promise<Client>
  deleteClient: (id: string) => Promise<void>
  inviteClient: (email: string) => Promise<InviteClientResult>
}

const PortalClientContext = createContext<PortalClientContextValue | null>(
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

export function PortalClientProvider({
  children,
}: {
  children: React.ReactNode
}) {
  const [clients, setClients] = useState<Client[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchClients = useCallback(async (filters?: ClientFilters) => {
    setLoading(true)
    setError(null)

    try {
      const query = new URLSearchParams()

      for (const [key, value] of Object.entries(filters ?? {})) {
        if (value != null) query.set(key, String(value))
      }

      const queryString = query.size > 0 ? `?${query.toString()}` : "",
        list = await apiFetch<Client[]>(`/api/portal/clients${queryString}`)

      setClients(list)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load clients")
    } finally {
      setLoading(false)
    }
  }, [])

  const fetchClient = useCallback(
    (id: string) => apiFetch<Client>(`/api/portal/clients/${id}`),
    []
  )

  const updateClient = useCallback(async (id: string, dto: updateClientDTO) => {
    const updated = await apiFetch<Client>(`/api/portal/clients/${id}`, {
      method: "PATCH",
      body: dto,
    })

    setClients((prev) =>
      prev.map((client) => (client.id == id ? updated : client))
    )

    return updated
  }, [])

  const activateClient = useCallback(async (id: string) => {
    const updated = await apiFetch<Client>(
      `/api/portal/clients/${id}/activate`,
      { method: "POST" }
    )

    setClients((prev) =>
      prev.map((client) => (client.id == id ? updated : client))
    )

    return updated
  }, [])

  const deactivateClient = useCallback(async (id: string) => {
    const updated = await apiFetch<Client>(
      `/api/portal/clients/${id}/deactivate`,
      { method: "POST" }
    )

    setClients((prev) =>
      prev.map((client) => (client.id == id ? updated : client))
    )

    return updated
  }, [])

  const deleteClient = useCallback(async (id: string) => {
    await apiFetch<void>(`/api/portal/clients/${id}`, { method: "DELETE" })

    setClients((prev) => prev.filter((client) => client.id != id))
  }, [])

  const inviteClient = useCallback((email: string) => {
    return apiFetch<InviteClientResult>("/api/portal/invite-client", {
      method: "POST",
      body: { email },
    })
  }, [])

  const value: PortalClientContextValue = {
    clients,
    loading,
    error,
    fetchClients,
    fetchClient,
    updateClient,
    activateClient,
    deactivateClient,
    deleteClient,
    inviteClient,
  }

  return (
    <PortalClientContext.Provider value={value}>
      {children}
    </PortalClientContext.Provider>
  )
}

export function usePortalClient(): PortalClientContextValue {
  const context = useContext(PortalClientContext)

  if (!context)
    throw new Error("usePortalClient must be used within a PortalClientProvider")

  return context
}
