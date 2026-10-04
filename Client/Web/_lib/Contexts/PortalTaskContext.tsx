"use client"

import { createContext, useCallback, useContext, useState } from "react"
import type {
  createTaskDTO,
  Task,
  TaskFilters,
  updateTaskDTO,
} from "@/_lib/Types/task.types"

type PortalTaskContextValue = {
  tasks: Task[]
  loading: boolean
  error: string | null
  fetchTasks: (filters?: TaskFilters) => Promise<void>
  createTask: (dto: createTaskDTO) => Promise<Task>
  updateTask: (id: string, dto: updateTaskDTO) => Promise<Task>
  deleteTask: (id: string) => Promise<void>
}

const PortalTaskContext = createContext<PortalTaskContextValue | null>(null)

async function apiFetch<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(path, options),
    data = await response.json().catch(() => null)

  if (!response.ok) throw new Error(data?.error ?? "Request failed")

  return data as T
}

export function PortalTaskProvider({
  children,
}: {
  children: React.ReactNode
}) {
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchTasks = useCallback(async (filters?: TaskFilters) => {
    setLoading(true)
    setError(null)

    try {
      const query = new URLSearchParams()

      for (const [key, value] of Object.entries(filters ?? {})) {
        if (value != null) query.set(key, String(value))
      }

      const queryString = query.size > 0 ? `?${query.toString()}` : "",
        list = await apiFetch<Task[]>(`/api/portal/tasks${queryString}`)

      setTasks(list)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load tasks")
    } finally {
      setLoading(false)
    }
  }, [])

  const createTask = useCallback(async (dto: createTaskDTO) => {
    const created = await apiFetch<Task>("/api/portal/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(dto),
    })

    setTasks((prev) => [created, ...prev])

    return created
  }, [])

  const updateTask = useCallback(async (id: string, dto: updateTaskDTO) => {
    const updated = await apiFetch<Task>(`/api/portal/tasks/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(dto),
    })

    setTasks((prev) => prev.map((task) => (task.id === id ? updated : task)))

    return updated
  }, [])

  const deleteTask = useCallback(async (id: string) => {
    await apiFetch(`/api/portal/tasks/${id}`, { method: "DELETE" })

    setTasks((prev) => prev.filter((task) => task.id !== id))
  }, [])

  const value: PortalTaskContextValue = {
    tasks,
    loading,
    error,
    fetchTasks,
    createTask,
    updateTask,
    deleteTask,
  }

  return (
    <PortalTaskContext.Provider value={value}>
      {children}
    </PortalTaskContext.Provider>
  )
}

export function usePortalTask(): PortalTaskContextValue {
  const context = useContext(PortalTaskContext)

  if (!context)
    throw new Error("usePortalTask must be used within a PortalTaskProvider")

  return context
}
