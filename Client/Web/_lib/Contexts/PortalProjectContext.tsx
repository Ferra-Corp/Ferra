"use client"

import { createContext, useCallback, useContext, useState } from "react"
import type {
  ComputeHistoryPoint,
  createProjectDTO,
  ProjectFilters,
  ProjectWithHealth,
  updateProjectDTO,
} from "@/_lib/Types/project.types"

type PortalProjectContextValue = {
  projects: ProjectWithHealth[]
  loading: boolean
  error: string | null
  fetchProjects: (filters?: ProjectFilters) => Promise<void>
  fetchProject: (id: string) => Promise<ProjectWithHealth>
  fetchComputeHistory: (id: string) => Promise<ComputeHistoryPoint[]>
  createProject: (dto: createProjectDTO) => Promise<ProjectWithHealth>
  updateProject: (
    id: string,
    dto: updateProjectDTO
  ) => Promise<ProjectWithHealth>
  deleteProject: (id: string) => Promise<void>
}

const PortalProjectContext = createContext<PortalProjectContextValue | null>(
  null
)

async function apiFetch<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(path, options),
    data = await response.json().catch(() => null)

  if (!response.ok) throw new Error(data?.error ?? "Request failed")

  return data as T
}

export function PortalProjectProvider({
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
          `/api/portal/projects${queryString}`
        )

      setProjects(list)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load projects")
    } finally {
      setLoading(false)
    }
  }, [])

  const fetchProject = useCallback(
    (id: string) => apiFetch<ProjectWithHealth>(`/api/portal/projects/${id}`),
    []
  )

  const fetchComputeHistory = useCallback(
    (id: string) =>
      apiFetch<ComputeHistoryPoint[]>(
        `/api/portal/projects/${id}/compute-history`
      ),
    []
  )

  const createProject = useCallback(async (dto: createProjectDTO) => {
    const created = await apiFetch<ProjectWithHealth>("/api/portal/projects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(dto),
    })

    setProjects((prev) => [created, ...prev])

    return created
  }, [])

  const updateProject = useCallback(
    async (id: string, dto: updateProjectDTO) => {
      const updated = await apiFetch<ProjectWithHealth>(
        `/api/portal/projects/${id}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(dto),
        }
      )

      setProjects((prev) =>
        prev.map((project) => (project.id === id ? updated : project))
      )

      return updated
    },
    []
  )

  const deleteProject = useCallback(async (id: string) => {
    await apiFetch(`/api/portal/projects/${id}`, { method: "DELETE" })

    setProjects((prev) => prev.filter((project) => project.id !== id))
  }, [])

  const value: PortalProjectContextValue = {
    projects,
    loading,
    error,
    fetchProjects,
    fetchProject,
    fetchComputeHistory,
    createProject,
    updateProject,
    deleteProject,
  }

  return (
    <PortalProjectContext.Provider value={value}>
      {children}
    </PortalProjectContext.Provider>
  )
}

export function usePortalProject(): PortalProjectContextValue {
  const context = useContext(PortalProjectContext)

  if (!context)
    throw new Error("usePortalProject must be used within a PortalProjectProvider")

  return context
}
