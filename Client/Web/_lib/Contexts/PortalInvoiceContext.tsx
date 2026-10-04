"use client"

import { createContext, useCallback, useContext, useState } from "react"
import type {
  createInvoiceDTO,
  Invoice,
  InvoiceFilters,
  updateInvoiceDTO,
} from "@/_lib/Types/invoice.types"

type PortalInvoiceContextValue = {
  invoices: Invoice[]
  loading: boolean
  error: string | null
  fetchInvoices: (filters?: InvoiceFilters) => Promise<void>
  createInvoice: (dto: createInvoiceDTO) => Promise<Invoice>
  updateInvoice: (id: string, dto: updateInvoiceDTO) => Promise<Invoice>
  deleteInvoice: (id: string) => Promise<void>
}

const PortalInvoiceContext = createContext<PortalInvoiceContextValue | null>(
  null
)

async function apiFetch<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(path, options),
    data = await response.json().catch(() => null)

  if (!response.ok) throw new Error(data?.error ?? "Request failed")

  return data as T
}

export function PortalInvoiceProvider({
  children,
}: {
  children: React.ReactNode
}) {
  const [invoices, setInvoices] = useState<Invoice[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchInvoices = useCallback(async (filters?: InvoiceFilters) => {
    setLoading(true)
    setError(null)

    try {
      const query = new URLSearchParams()

      for (const [key, value] of Object.entries(filters ?? {})) {
        if (value != null) query.set(key, String(value))
      }

      const queryString = query.size > 0 ? `?${query.toString()}` : "",
        list = await apiFetch<Invoice[]>(`/api/portal/invoices${queryString}`)

      setInvoices(list)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load invoices")
    } finally {
      setLoading(false)
    }
  }, [])

  const createInvoice = useCallback(async (dto: createInvoiceDTO) => {
    const created = await apiFetch<Invoice>("/api/portal/invoices", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(dto),
    })

    setInvoices((prev) => [created, ...prev])

    return created
  }, [])

  const updateInvoice = useCallback(
    async (id: string, dto: updateInvoiceDTO) => {
      const updated = await apiFetch<Invoice>(`/api/portal/invoices/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(dto),
      })

      setInvoices((prev) =>
        prev.map((invoice) => (invoice.id === id ? updated : invoice))
      )

      return updated
    },
    []
  )

  const deleteInvoice = useCallback(async (id: string) => {
    await apiFetch(`/api/portal/invoices/${id}`, { method: "DELETE" })

    setInvoices((prev) => prev.filter((invoice) => invoice.id !== id))
  }, [])

  const value: PortalInvoiceContextValue = {
    invoices,
    loading,
    error,
    fetchInvoices,
    createInvoice,
    updateInvoice,
    deleteInvoice,
  }

  return (
    <PortalInvoiceContext.Provider value={value}>
      {children}
    </PortalInvoiceContext.Provider>
  )
}

export function usePortalInvoice(): PortalInvoiceContextValue {
  const context = useContext(PortalInvoiceContext)

  if (!context)
    throw new Error("usePortalInvoice must be used within a PortalInvoiceProvider")

  return context
}
