"use client"

import { createContext, useCallback, useContext, useState } from "react"
import type {
  createCurrencyDTO,
  Currency,
  CurrencyFilters,
  updateCurrencyDTO,
} from "@/_lib/Types/currency.types"

type PortalCurrencyContextValue = {
  currencies: Currency[]
  loading: boolean
  error: string | null
  fetchCurrencies: (filters?: CurrencyFilters) => Promise<void>
  createCurrency: (dto: createCurrencyDTO) => Promise<Currency>
  updateCurrency: (code: string, dto: updateCurrencyDTO) => Promise<Currency>
  deleteCurrency: (code: string) => Promise<void>
}

const PortalCurrencyContext = createContext<PortalCurrencyContextValue | null>(
  null
)

async function apiFetch<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(path, options),
    data = await response.json().catch(() => null)

  if (!response.ok) throw new Error(data?.error ?? "Request failed")

  return data as T
}

export function PortalCurrencyProvider({
  children,
}: {
  children: React.ReactNode
}) {
  const [currencies, setCurrencies] = useState<Currency[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchCurrencies = useCallback(async (filters?: CurrencyFilters) => {
    setLoading(true)
    setError(null)

    try {
      const query =
          filters?.is_active != null ? `?is_active=${filters.is_active}` : "",
        list = await apiFetch<Currency[]>(`/api/public/currencies${query}`)

      setCurrencies(list)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load currencies")
    } finally {
      setLoading(false)
    }
  }, [])

  const createCurrency = useCallback(async (dto: createCurrencyDTO) => {
    const created = await apiFetch<Currency>("/api/portal/currencies", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(dto),
    })

    setCurrencies((prev) => [...prev, created])

    return created
  }, [])

  const updateCurrency = useCallback(
    async (code: string, dto: updateCurrencyDTO) => {
      const updated = await apiFetch<Currency>(
        `/api/portal/currencies/${code}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(dto),
        }
      )

      setCurrencies((prev) =>
        prev.map((currency) => (currency.code === code ? updated : currency))
      )

      return updated
    },
    []
  )

  const deleteCurrency = useCallback(async (code: string) => {
    await apiFetch(`/api/portal/currencies/${code}`, { method: "DELETE" })

    setCurrencies((prev) => prev.filter((currency) => currency.code !== code))
  }, [])

  const value: PortalCurrencyContextValue = {
    currencies,
    loading,
    error,
    fetchCurrencies,
    createCurrency,
    updateCurrency,
    deleteCurrency,
  }

  return (
    <PortalCurrencyContext.Provider value={value}>
      {children}
    </PortalCurrencyContext.Provider>
  )
}

export function usePortalCurrency(): PortalCurrencyContextValue {
  const context = useContext(PortalCurrencyContext)

  if (!context)
    throw new Error(
      "usePortalCurrency must be used within a PortalCurrencyProvider"
    )

  return context
}
