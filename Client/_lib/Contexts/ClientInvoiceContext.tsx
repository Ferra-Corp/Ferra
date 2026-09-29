"use client"

import { createContext, useCallback, useContext, useState } from "react"
import type { Invoice, InvoiceFilters } from "@/_lib/Types/invoice.types"

type ClientInvoiceContextValue = {
  invoices: Invoice[]
  loading: boolean
  error: string | null
  fetchInvoices: (filters?: InvoiceFilters) => Promise<void>
  fetchInvoice: (id: string) => Promise<Invoice>
}

const ClientInvoiceContext = createContext<ClientInvoiceContextValue | null>(
  null
)

async function apiFetch<T>(path: string): Promise<T> {
  const response = await fetch(path),
    data = await response.json().catch(() => null)

  if (!response.ok) throw new Error(data?.error ?? "Request failed")

  return data as T
}

export function ClientInvoiceProvider({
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
        list = await apiFetch<Invoice[]>(`/api/client/invoices${queryString}`)

      setInvoices(list)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load invoices")
    } finally {
      setLoading(false)
    }
  }, [])

  const fetchInvoice = useCallback(
    (id: string) => apiFetch<Invoice>(`/api/client/invoices/${id}`),
    []
  )

  const value: ClientInvoiceContextValue = {
    invoices,
    loading,
    error,
    fetchInvoices,
    fetchInvoice,
  }

  return (
    <ClientInvoiceContext.Provider value={value}>
      {children}
    </ClientInvoiceContext.Provider>
  )
}

export function useClientInvoice(): ClientInvoiceContextValue {
  const context = useContext(ClientInvoiceContext)

  if (!context)
    throw new Error(
      "useClientInvoice must be used within a ClientInvoiceProvider"
    )

  return context
}
