"use client"

import { createContext, useCallback, useContext, useState } from "react"
import type { ContactSubmission } from "@/_lib/Types/contact.types"

type PortalContactContextValue = {
  submissions: ContactSubmission[]
  loading: boolean
  error: string | null
  fetchSubmissions: () => Promise<void>
}

const PortalContactContext = createContext<PortalContactContextValue | null>(
  null
)

async function apiFetch<T>(path: string): Promise<T> {
  const response = await fetch(path),
    data = await response.json().catch(() => null)

  if (!response.ok) throw new Error(data?.error ?? "Request failed")

  return data as T
}

export function PortalContactProvider({
  children,
}: {
  children: React.ReactNode
}) {
  const [submissions, setSubmissions] = useState<ContactSubmission[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchSubmissions = useCallback(async () => {
    setLoading(true)
    setError(null)

    try {
      setSubmissions(await apiFetch<ContactSubmission[]>("/api/portal/contact"))
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load submissions"
      )
    } finally {
      setLoading(false)
    }
  }, [])

  const value: PortalContactContextValue = {
    submissions,
    loading,
    error,
    fetchSubmissions,
  }

  return (
    <PortalContactContext.Provider value={value}>
      {children}
    </PortalContactContext.Provider>
  )
}

export function usePortalContact(): PortalContactContextValue {
  const context = useContext(PortalContactContext)

  if (!context)
    throw new Error(
      "usePortalContact must be used within a PortalContactProvider"
    )

  return context
}
