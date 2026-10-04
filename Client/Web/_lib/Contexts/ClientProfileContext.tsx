"use client"

import { createContext, useCallback, useContext, useState } from "react"
import type { Client, updateClientDTO } from "@/_lib/Types/client.types"

type ClientProfileContextValue = {
  profile: Client | null
  loading: boolean
  error: string | null
  fetchProfile: () => Promise<void>
  updateProfile: (dto: updateClientDTO) => Promise<Client>
}

const ClientProfileContext = createContext<ClientProfileContextValue | null>(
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

export function ClientProfileProvider({
  children,
}: {
  children: React.ReactNode
}) {
  const [profile, setProfile] = useState<Client | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchProfile = useCallback(async () => {
    setLoading(true)
    setError(null)

    try {
      setProfile(await apiFetch<Client>("/api/client/profile"))
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load profile")
    } finally {
      setLoading(false)
    }
  }, [])

  const updateProfile = useCallback(async (dto: updateClientDTO) => {
    const updated = await apiFetch<Client>("/api/client/profile", {
      method: "PATCH",
      body: dto,
    })

    setProfile(updated)

    return updated
  }, [])

  const value: ClientProfileContextValue = {
    profile,
    loading,
    error,
    fetchProfile,
    updateProfile,
  }

  return (
    <ClientProfileContext.Provider value={value}>
      {children}
    </ClientProfileContext.Provider>
  )
}

export function useClientProfile(): ClientProfileContextValue {
  const context = useContext(ClientProfileContext)

  if (!context)
    throw new Error(
      "useClientProfile must be used within a ClientProfileProvider"
    )

  return context
}
