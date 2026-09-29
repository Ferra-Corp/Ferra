"use client"

import { createContext, useCallback, useContext, useState } from "react"
import type {
  initializePaymentDTO,
  InitializePaymentResult,
  Payment,
  PaymentFilters,
} from "@/_lib/Types/payment.types"

type PortalPaymentContextValue = {
  payments: Payment[]
  loading: boolean
  error: string | null
  fetchPayments: (filters?: PaymentFilters) => Promise<void>
  initializePayment: (
    dto: initializePaymentDTO
  ) => Promise<InitializePaymentResult>
  verifyPayment: (reference: string) => Promise<Payment>
}

const PortalPaymentContext = createContext<PortalPaymentContextValue | null>(
  null
)

async function apiFetch<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(path, options),
    data = await response.json().catch(() => null)

  if (!response.ok) throw new Error(data?.error ?? "Request failed")

  return data as T
}

export function PortalPaymentProvider({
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
        list = await apiFetch<Payment[]>(`/api/portal/payments${queryString}`)

      setPayments(list)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load payments")
    } finally {
      setLoading(false)
    }
  }, [])

  const initializePayment = useCallback(async (dto: initializePaymentDTO) => {
    const result = await apiFetch<InitializePaymentResult>(
      "/api/portal/payments/initialize",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(dto),
      }
    )

    setPayments((prev) => [result.payment, ...prev])

    return result
  }, [])

  const verifyPayment = useCallback(async (reference: string) => {
    const updated = await apiFetch<Payment>(
      `/api/portal/payments/verify/${reference}`
    )

    setPayments((prev) =>
      prev.map((payment) => (payment.id === updated.id ? updated : payment))
    )

    return updated
  }, [])

  const value: PortalPaymentContextValue = {
    payments,
    loading,
    error,
    fetchPayments,
    initializePayment,
    verifyPayment,
  }

  return (
    <PortalPaymentContext.Provider value={value}>
      {children}
    </PortalPaymentContext.Provider>
  )
}

export function usePortalPayment(): PortalPaymentContextValue {
  const context = useContext(PortalPaymentContext)

  if (!context)
    throw new Error("usePortalPayment must be used within a PortalPaymentProvider")

  return context
}
