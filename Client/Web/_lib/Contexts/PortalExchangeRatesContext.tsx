"use client"

import { createContext, useCallback, useContext, useState } from "react"
import type {
  createExchangeRateDTO,
  ExchangeRate,
  ExchangeRateFilters,
  updateExchangeRateDTO,
} from "@/_lib/Types/exchange-rate.types"

type PortalExchangeRatesContextValue = {
  exchangeRates: ExchangeRate[]
  loading: boolean
  error: string | null
  fetchExchangeRates: (filters?: ExchangeRateFilters) => Promise<void>
  createExchangeRate: (dto: createExchangeRateDTO) => Promise<ExchangeRate>
  updateExchangeRate: (
    id: string,
    dto: updateExchangeRateDTO
  ) => Promise<ExchangeRate>
  deleteExchangeRate: (id: string) => Promise<void>
}

const PortalExchangeRatesContext =
  createContext<PortalExchangeRatesContextValue | null>(null)

async function apiFetch<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(path, options),
    data = await response.json().catch(() => null)

  if (!response.ok) throw new Error(data?.error ?? "Request failed")

  return data as T
}

export function PortalExchangeRatesProvider({
  children,
}: {
  children: React.ReactNode
}) {
  const [exchangeRates, setExchangeRates] = useState<ExchangeRate[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchExchangeRates = useCallback(
    async (filters?: ExchangeRateFilters) => {
      setLoading(true)
      setError(null)

      try {
        const query = new URLSearchParams()

        for (const [key, value] of Object.entries(filters ?? {})) {
          if (value != null) query.set(key, String(value))
        }

        const queryString = query.size > 0 ? `?${query.toString()}` : "",
          list = await apiFetch<ExchangeRate[]>(
            `/api/public/exchange-rates${queryString}`
          )

        setExchangeRates(list)
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to load exchange rates"
        )
      } finally {
        setLoading(false)
      }
    },
    []
  )

  const createExchangeRate = useCallback(
    async (dto: createExchangeRateDTO) => {
      const created = await apiFetch<ExchangeRate>(
        "/api/portal/exchange-rates",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(dto),
        }
      )

      setExchangeRates((prev) => [...prev, created])

      return created
    },
    []
  )

  const updateExchangeRate = useCallback(
    async (id: string, dto: updateExchangeRateDTO) => {
      const updated = await apiFetch<ExchangeRate>(
        `/api/portal/exchange-rates/${id}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(dto),
        }
      )

      setExchangeRates((prev) =>
        prev.map((rate) => (rate.id === id ? updated : rate))
      )

      return updated
    },
    []
  )

  const deleteExchangeRate = useCallback(async (id: string) => {
    await apiFetch(`/api/portal/exchange-rates/${id}`, { method: "DELETE" })

    setExchangeRates((prev) => prev.filter((rate) => rate.id !== id))
  }, [])

  const value: PortalExchangeRatesContextValue = {
    exchangeRates,
    loading,
    error,
    fetchExchangeRates,
    createExchangeRate,
    updateExchangeRate,
    deleteExchangeRate,
  }

  return (
    <PortalExchangeRatesContext.Provider value={value}>
      {children}
    </PortalExchangeRatesContext.Provider>
  )
}

export function usePortalExchangeRates(): PortalExchangeRatesContextValue {
  const context = useContext(PortalExchangeRatesContext)

  if (!context)
    throw new Error(
      "usePortalExchangeRates must be used within a PortalExchangeRatesProvider"
    )

  return context
}
