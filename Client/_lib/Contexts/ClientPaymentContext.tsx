"use client"

import { createContext, useCallback, useContext, useState } from "react"
import type { Payment, PaymentFilters } from "@/_lib/Types/payment.types"

type ClientPaymentContextValue = {
  payments: Payment[]
  loading: boolean
  error: string | null
  fetchPayments: (filters?: PaymentFilters) => Promise<void>
  fetchPayment: (id: string) => Promise<Payment>
  verifyPayment: (reference: string) => Promise<Payment>
}

const ClientPaymentContext = createContext<ClientPaymentContextValue | null>(
  null
)

async function apiFetch<T>(path: string): Promise<T> {
  const response = await fetch(path),
    data = await response.json().catch(() => null)

  if (!response.ok) throw new Error(data?.error ?? "Request failed")

  return data as T
}

export function ClientPaymentProvider({
  children,
}: {
  children: React.ReactNode
}) {
  const [payments, setPayments] = useState<Payment[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchPayments = useCallback(async (filters?: PaymentFilters) => {
    setLoading(true)
    setError(null)

    try {
      const query = new URLSearchParams()

      for (const [key, value] of Object.entries(filters ?? {})) {
        if (value != null) query.set(key, String(value))
      }

      const queryString = query.size > 0 ? `?${query.toString()}` : "",
        list = await apiFetch<Payment[]>(`/api/client/payments${queryString}`)

      setPayments(list)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load payments")
    } finally {
      setLoading(false)
    }
  }, [])

  const fetchPayment = useCallback(
    (id: string) => apiFetch<Payment>(`/api/client/payments/${id}`),
    []
  )

  const verifyPayment = useCallback(async (reference: string) => {
    const updated = await apiFetch<Payment>(
      `/api/client/payments/verify/${reference}`
    )

    setPayments((prev) =>
      prev.map((payment) => (payment.id == updated.id ? updated : payment))
    )

    return updated
  }, [])

  const value: ClientPaymentContextValue = {
    payments,
    loading,
    error,
    fetchPayments,
    fetchPayment,
    verifyPayment,
  }

  return (
    <ClientPaymentContext.Provider value={value}>
      {children}
    </ClientPaymentContext.Provider>
  )
}

export function useClientPayment(): ClientPaymentContextValue {
  const context = useContext(ClientPaymentContext)

  if (!context)
    throw new Error(
      "useClientPayment must be used within a ClientPaymentProvider"
    )

  return context
}
