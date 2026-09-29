"use client"

import { createContext, useCallback, useContext, useState } from "react"
import type {
  createTestimonialDTO,
  Testimonial,
  updateTestimonialDTO,
} from "@/_lib/Types/testimonial.types"

type PortalTestimonialContextValue = {
  testimonials: Testimonial[]
  loading: boolean
  error: string | null
  fetchTestimonials: () => Promise<void>
  createTestimonial: (dto: createTestimonialDTO) => Promise<Testimonial>
  updateTestimonial: (id: string, dto: updateTestimonialDTO) => Promise<Testimonial>
  deleteTestimonial: (id: string) => Promise<void>
}

const PortalTestimonialContext = createContext<PortalTestimonialContextValue | null>(
  null
)

async function apiFetch<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(path, options),
    data = await response.json().catch(() => null)

  if (!response.ok) throw new Error(data?.error ?? "Request failed")

  return data as T
}

export function PortalTestimonialProvider({
  children,
}: {
  children: React.ReactNode
}) {
  const [testimonials, setTestimonials] = useState<Testimonial[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchTestimonials = useCallback(async () => {
    setLoading(true)
    setError(null)

    try {
      setTestimonials(await apiFetch<Testimonial[]>("/api/portal/testimonials"))
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load testimonials")
    } finally {
      setLoading(false)
    }
  }, [])

  const createTestimonial = useCallback(async (dto: createTestimonialDTO) => {
    const created = await apiFetch<Testimonial>("/api/portal/testimonials", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(dto),
    })

    setTestimonials((prev) => [...prev, created])

    return created
  }, [])

  const updateTestimonial = useCallback(
    async (id: string, dto: updateTestimonialDTO) => {
      const updated = await apiFetch<Testimonial>(`/api/portal/testimonials/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(dto),
      })

      setTestimonials((prev) =>
        prev.map((testimonial) => (testimonial.id === id ? updated : testimonial))
      )

      return updated
    },
    []
  )

  const deleteTestimonial = useCallback(async (id: string) => {
    await apiFetch(`/api/portal/testimonials/${id}`, { method: "DELETE" })

    setTestimonials((prev) => prev.filter((testimonial) => testimonial.id !== id))
  }, [])

  const value: PortalTestimonialContextValue = {
    testimonials,
    loading,
    error,
    fetchTestimonials,
    createTestimonial,
    updateTestimonial,
    deleteTestimonial,
  }

  return (
    <PortalTestimonialContext.Provider value={value}>
      {children}
    </PortalTestimonialContext.Provider>
  )
}

export function usePortalTestimonial(): PortalTestimonialContextValue {
  const context = useContext(PortalTestimonialContext)

  if (!context)
    throw new Error(
      "usePortalTestimonial must be used within a PortalTestimonialProvider"
    )

  return context
}
