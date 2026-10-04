"use client"

import { createContext, useCallback, useContext, useState } from "react"
import type { SiteSetting } from "@/_lib/Types/setting.types"

type PortalSettingsContextValue = {
  settings: SiteSetting[]
  loading: boolean
  error: string | null
  fetchSettings: () => Promise<void>
  upsertSetting: (key: string, value: string) => Promise<SiteSetting>
  deleteSetting: (key: string) => Promise<void>
}

const PortalSettingsContext = createContext<PortalSettingsContextValue | null>(
  null
)

async function apiFetch<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(path, options),
    data = await response.json().catch(() => null)

  if (!response.ok) throw new Error(data?.error ?? "Request failed")

  return data as T
}

export function PortalSettingsProvider({
  children,
}: {
  children: React.ReactNode
}) {
  const [settings, setSettings] = useState<SiteSetting[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchSettings = useCallback(async () => {
    setLoading(true)
    setError(null)

    try {
      // The list endpoint is intentionally public (no auth on the backend's
      // GET), so this goes through the public proxy rather than a portal one.
      const list = await apiFetch<SiteSetting[]>("/api/public/settings")

      setSettings(list)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load settings")
    } finally {
      setLoading(false)
    }
  }, [])

  const upsertSetting = useCallback(async (key: string, value: string) => {
    const updated = await apiFetch<SiteSetting>(
      `/api/portal/settings/${encodeURIComponent(key)}`,
      {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ value }),
      }
    )

    setSettings((prev) => {
      const exists = prev.some((s) => s.key === key)

      return exists
        ? prev.map((s) => (s.key === key ? updated : s))
        : [...prev, updated]
    })

    return updated
  }, [])

  const deleteSetting = useCallback(async (key: string) => {
    await apiFetch(`/api/portal/settings/${encodeURIComponent(key)}`, {
      method: "DELETE",
    })

    setSettings((prev) => prev.filter((s) => s.key !== key))
  }, [])

  const value: PortalSettingsContextValue = {
    settings,
    loading,
    error,
    fetchSettings,
    upsertSetting,
    deleteSetting,
  }

  return (
    <PortalSettingsContext.Provider value={value}>
      {children}
    </PortalSettingsContext.Provider>
  )
}

export function usePortalSettings(): PortalSettingsContextValue {
  const context = useContext(PortalSettingsContext)

  if (!context)
    throw new Error(
      "usePortalSettings must be used within a PortalSettingsProvider"
    )

  return context
}
