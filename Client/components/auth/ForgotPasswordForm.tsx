"use client"

import { useState, type FormEvent } from "react"
import { useSearchParams } from "next/navigation"
import { useAuth } from "@/_lib/Contexts/AuthContext"
import { AuthField, AuthHeading, AuthLink, AuthSubmit } from "./AuthCard"

export function ForgotPasswordForm() {
  const searchParams = useSearchParams()
  const isClient = searchParams.get("type") === "client"
  const { requestStaffPasswordReset, requestClientPasswordReset } = useAuth()
  const [sent, setSent] = useState(false)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const email = String(new FormData(e.currentTarget).get("email") ?? "")
    setError(null)
    setPending(true)
    try {
      await (isClient
        ? requestClientPasswordReset(email)
        : requestStaffPasswordReset(email))
      setSent(true)
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong. Try again."
      )
    } finally {
      setPending(false)
    }
  }

  if (sent) {
    return (
      <>
        <AuthHeading
          title="Check your email"
          description="If an account exists for that address, a reset link is on its way. It expires in 30 minutes."
        />
        <AuthLink href="/auth/login" className="text-center">
          ← Back to sign in
        </AuthLink>
      </>
    )
  }

  return (
    <>
      <AuthHeading
        title="Forgot password"
        description="Enter your email and we'll send a reset link."
      />
      <form onSubmit={onSubmit} className="flex flex-col gap-[18px]">
        <AuthField
          id="email"
          name="email"
          type="email"
          label="Email"
          placeholder="you@company.com"
          autoComplete="email"
          required
          error={error ?? undefined}
        />
        <AuthSubmit type="submit" disabled={pending}>
          {pending ? "Sending…" : "Send reset link"}
        </AuthSubmit>
        <AuthLink href="/auth/login" className="mt-1 text-center">
          ← Back to sign in
        </AuthLink>
      </form>
    </>
  )
}
