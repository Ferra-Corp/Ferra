"use client"

import { createContext, useCallback, useContext, useState } from "react"
import type {
  MaintenanceDocument,
  MaintenanceDocumentFilters,
} from "@/_lib/Types/maintenance-document.types"

type ClientMaintenanceDocumentContextValue = {
  documents: MaintenanceDocument[]
  loading: boolean
  error: string | null
  fetchDocuments: (filters?: MaintenanceDocumentFilters) => Promise<void>
  fetchDocument: (id: string) => Promise<MaintenanceDocument>
}

const ClientMaintenanceDocumentContext =
  createContext<ClientMaintenanceDocumentContextValue | null>(null)

async function apiFetch<T>(path: string): Promise<T> {
  const response = await fetch(path),
    data = await response.json().catch(() => null)

  if (!response.ok) throw new Error(data?.error ?? "Request failed")

  return data as T
}

export function ClientMaintenanceDocumentProvider({
  children,
}: {
  children: React.ReactNode
}) {
  const [documents, setDocuments] = useState<MaintenanceDocument[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchDocuments = useCallback(
    async (filters?: MaintenanceDocumentFilters) => {
      setLoading(true)
      setError(null)

      try {
        const query = new URLSearchParams()

        for (const [key, value] of Object.entries(filters ?? {})) {
          if (value != null) query.set(key, String(value))
        }

        const queryString = query.size > 0 ? `?${query.toString()}` : "",
          list = await apiFetch<MaintenanceDocument[]>(
            `/api/client/maintenance-documents${queryString}`
          )

        setDocuments(list)
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to load documents"
        )
      } finally {
        setLoading(false)
      }
    },
    []
  )

  const fetchDocument = useCallback(
    (id: string) =>
      apiFetch<MaintenanceDocument>(`/api/client/maintenance-documents/${id}`),
    []
  )

  const value: ClientMaintenanceDocumentContextValue = {
    documents,
    loading,
    error,
    fetchDocuments,
    fetchDocument,
  }

  return (
    <ClientMaintenanceDocumentContext.Provider value={value}>
      {children}
    </ClientMaintenanceDocumentContext.Provider>
  )
}

export function useClientMaintenanceDocument(): ClientMaintenanceDocumentContextValue {
  const context = useContext(ClientMaintenanceDocumentContext)

  if (!context)
    throw new Error(
      "useClientMaintenanceDocument must be used within a ClientMaintenanceDocumentProvider"
    )

  return context
}
