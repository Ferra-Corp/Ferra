"use client"

import { createContext, useCallback, useContext, useState } from "react"
import type {
  createMaintenanceDocumentDTO,
  MaintenanceDocument,
  MaintenanceDocumentFilters,
  updateMaintenanceDocumentDTO,
} from "@/_lib/Types/maintenance-document.types"

type PortalMaintenanceDocumentContextValue = {
  documents: MaintenanceDocument[]
  loading: boolean
  error: string | null
  fetchDocuments: (filters?: MaintenanceDocumentFilters) => Promise<void>
  fetchDocument: (id: string) => Promise<MaintenanceDocument>
  createDocument: (
    dto: createMaintenanceDocumentDTO
  ) => Promise<MaintenanceDocument>
  updateDocument: (
    id: string,
    dto: updateMaintenanceDocumentDTO
  ) => Promise<MaintenanceDocument>
  deleteDocument: (id: string) => Promise<void>
}

const PortalMaintenanceDocumentContext =
  createContext<PortalMaintenanceDocumentContextValue | null>(null)

async function apiFetch<T>(
  path: string,
  options?: { method?: string; body?: unknown }
): Promise<T> {
  const response = await fetch(path, {
      method: options?.method ?? "GET",
      headers:
        options?.body !== undefined
          ? { "Content-Type": "application/json" }
          : undefined,
      body:
        options?.body !== undefined ? JSON.stringify(options.body) : undefined,
    }),
    data = await response.json().catch(() => null)

  if (!response.ok) throw new Error(data?.error ?? "Request failed")

  return data as T
}

export function PortalMaintenanceDocumentProvider({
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
            `/api/portal/maintenance-documents${queryString}`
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
      apiFetch<MaintenanceDocument>(`/api/portal/maintenance-documents/${id}`),
    []
  )

  const createDocument = useCallback(
    async (dto: createMaintenanceDocumentDTO) => {
      const created = await apiFetch<MaintenanceDocument>(
        "/api/portal/maintenance-documents",
        { method: "POST", body: dto }
      )

      setDocuments((prev) => [created, ...prev])

      return created
    },
    []
  )

  const updateDocument = useCallback(
    async (id: string, dto: updateMaintenanceDocumentDTO) => {
      const updated = await apiFetch<MaintenanceDocument>(
        `/api/portal/maintenance-documents/${id}`,
        { method: "PATCH", body: dto }
      )

      setDocuments((prev) =>
        prev.map((document) => (document.id == id ? updated : document))
      )

      return updated
    },
    []
  )

  const deleteDocument = useCallback(async (id: string) => {
    await apiFetch<void>(`/api/portal/maintenance-documents/${id}`, {
      method: "DELETE",
    })

    setDocuments((prev) => prev.filter((document) => document.id != id))
  }, [])

  const value: PortalMaintenanceDocumentContextValue = {
    documents,
    loading,
    error,
    fetchDocuments,
    fetchDocument,
    createDocument,
    updateDocument,
    deleteDocument,
  }

  return (
    <PortalMaintenanceDocumentContext.Provider value={value}>
      {children}
    </PortalMaintenanceDocumentContext.Provider>
  )
}

export function usePortalMaintenanceDocument(): PortalMaintenanceDocumentContextValue {
  const context = useContext(PortalMaintenanceDocumentContext)

  if (!context)
    throw new Error(
      "usePortalMaintenanceDocument must be used within a PortalMaintenanceDocumentProvider"
    )

  return context
}
