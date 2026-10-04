"use client"

import { createContext, useCallback, useContext, useState } from "react"
import type {
  ContactSubmission,
  createContactSubmissionDTO,
} from "@/_lib/Types/contact.types"

type PublicContactContextValue = {
  submitting: boolean
  error: string | null
  submitContact: (dto: createContactSubmissionDTO) => Promise<ContactSubmission>
}

const PublicContactContext = createContext<PublicContactContextValue | null>(
  null
)

export function PublicContactProvider({
  children,
}: {
  children: React.ReactNode
}) {
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const submitContact = useCallback(async (dto: createContactSubmissionDTO) => {
    setSubmitting(true)
    setError(null)

    try {
      const response = await fetch("/api/public/contact", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(dto),
        }),
        data = await response.json().catch(() => null)

      if (!response.ok) throw new Error(data?.error ?? "Failed to send message")

      return data as ContactSubmission
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to send message"

      setError(message)
      throw err
    } finally {
      setSubmitting(false)
    }
  }, [])

  const value: PublicContactContextValue = {
    submitting,
    error,
    submitContact,
  }

  return (
    <PublicContactContext.Provider value={value}>
      {children}
    </PublicContactContext.Provider>
  )
}

export function usePublicContact(): PublicContactContextValue {
  const context = useContext(PublicContactContext)

  if (!context)
    throw new Error(
      "usePublicContact must be used within a PublicContactProvider"
    )

  return context
}
