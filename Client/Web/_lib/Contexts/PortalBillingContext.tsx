"use client"

import { createContext, useCallback, useContext, useState } from "react"
import type {
  Billing,
  createBillingDTO,
  updateBillingDTO,
} from "@/_lib/Types/billing.types"

type PortalBillingContextValue = {
  billings: Billing[]
  loading: boolean
  error: string | null
  fetchBillings: () => Promise<void>
  createBilling: (dto: createBillingDTO) => Promise<Billing>
  updateBilling: (id: string, dto: updateBillingDTO) => Promise<Billing>
  deleteBilling: (id: string) => Promise<void>
}

const PortalBillingContext = createContext<PortalBillingContextValue | null>(
  null
)

async function apiFetch<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(path, options),
    data = await response.json().catch(() => null)

  if (!response.ok) throw new Error(data?.error ?? "Request failed")

  return data as T
}

export function PortalBillingProvider({
  children,
}: {
  children: React.ReactNode
}) {
  const [billings, setBillings] = useState<Billing[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchBillings = useCallback(async () => {
    setLoading(true)
    setError(null)

    try {
      setBillings(await apiFetch<Billing[]>("/api/portal/billing"))
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load billing")
    } finally {
      setLoading(false)
    }
  }, [])

  const createBilling = useCallback(async (dto: createBillingDTO) => {
    const created = await apiFetch<Billing>("/api/portal/billing", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(dto),
    })

    setBillings((prev) => [created, ...prev])

    return created
  }, [])

  const updateBilling = useCallback(
    async (id: string, dto: updateBillingDTO) => {
      const updated = await apiFetch<Billing>(`/api/portal/billing/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(dto),
      })

      setBillings((prev) =>
        prev.map((billing) => (billing.id === id ? updated : billing))
      )

      return updated
    },
    []
  )

  const deleteBilling = useCallback(async (id: string) => {
    await apiFetch(`/api/portal/billing/${id}`, { method: "DELETE" })

    setBillings((prev) => prev.filter((billing) => billing.id !== id))
  }, [])

  const value: PortalBillingContextValue = {
    billings,
    loading,
    error,
    fetchBillings,
    createBilling,
    updateBilling,
    deleteBilling,
  }

  return (
    <PortalBillingContext.Provider value={value}>
      {children}
    </PortalBillingContext.Provider>
  )
}

export function usePortalBilling(): PortalBillingContextValue {
  const context = useContext(PortalBillingContext)

  if (!context)
    throw new Error("usePortalBilling must be used within a PortalBillingProvider")

  return context
}
