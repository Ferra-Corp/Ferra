"use client"

import { createContext, useCallback, useContext, useState } from "react"
import type {
  ComputeHistoryPoint,
  ProjectFilters,
  ProjectWithHealth,
} from "@/_lib/Types/project.types"

type ClientProjectContextValue = {
  projects: ProjectWithHealth[]
  loading: boolean
  error: string | null
  fetchProjects: (filters?: ProjectFilters) => Promise<void>
  fetchProject: (id: string) => Promise<ProjectWithHealth>
  fetchComputeHistory: (id: string) => Promise<ComputeHistoryPoint[]>
}

const ClientProjectContext = createContext<ClientProjectContextValue | null>(
  null
)

async function apiFetch<T>(path: string): Promise<T> {
  const response = await fetch(path),
    data = await response.json().catch(() => null)

  if (!response.ok) throw new Error(data?.error ?? "Request failed")

  return data as T
}

export function ClientProjectProvider({
  children,
}: {
  children: React.ReactNode
}) {
  const [projects, setProjects] = useState<ProjectWithHealth[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchProjects = useCallback(async (filters?: ProjectFilters) => {
    setLoading(true)
    setError(null)

    try {
      const query = new URLSearchParams()

      for (const [key, value] of Object.entries(filters ?? {})) {
        if (value != null) query.set(key, String(value))
      }

      const queryString = query.size > 0 ? `?${query.toString()}` : "",
        list = await apiFetch<ProjectWithHealth[]>(
          `/api/client/projects${queryString}`
        )

      setProjects(list)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load projects")
    } finally {
      setLoading(false)
    }
  }, [])

  const fetchProject = useCallback(
    (id: string) => apiFetch<ProjectWithHealth>(`/api/client/projects/${id}`),
    []
  )

  const fetchComputeHistory = useCallback(
    (id: string) =>
      apiFetch<ComputeHistoryPoint[]>(
        `/api/client/projects/${id}/compute-history`
      ),
    []
  )

  const value: ClientProjectContextValue = {
    projects,
    loading,
    error,
    fetchProjects,
    fetchProject,
    fetchComputeHistory,
  }

  return (
    <ClientProjectContext.Provider value={value}>
      {children}
    </ClientProjectContext.Provider>
  )
}

export function useClientProject(): ClientProjectContextValue {
  const context = useContext(ClientProjectContext)

  if (!context)
    throw new Error(
      "useClientProject must be used within a ClientProjectProvider"
    )

  return context
}
