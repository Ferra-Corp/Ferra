"use client"

import { useState, type FormEvent } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { useAuth } from "@/_lib/Contexts/AuthContext"
import { AuthField, AuthHeading, AuthLink, AuthSubmit } from "./AuthCard"

const MIN_LENGTH = 8

export function ResetPasswordForm() {
  const router = useRouter()
  const token = useSearchParams().get("token")
  const { resetPassword } = useAuth()
  const [done, setDone] = useState(false)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [needsCode, setNeedsCode] = useState(false)
  const [destination, setDestination] = useState<"/portal" | "/client">(
    "/portal"
  )

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!token) return
    const data = new FormData(e.currentTarget)
    const password = String(data.get("password") ?? "")
    const confirm = String(data.get("confirm") ?? "")
    const code = String(data.get("code") ?? "")
    if (password.length < MIN_LENGTH)
      return setError(`Use at least ${MIN_LENGTH} characters.`)
    if (password !== confirm) return setError("Passwords don’t match.")
    setError(null)
    setPending(true)
    try {
      const result = await resetPassword({
        token,
        new_password: password,
        code: code || undefined,
      })
      if ("profile" in result)
        setDestination(result.type === "staff" ? "/portal" : "/client")
      setDone(true)
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Could not reset your password. Try again."
      if (message === "Two-factor code required") {
        setNeedsCode(true)
        setError(
          "This account has two-factor authentication enabled. Enter your current code to continue."
        )
      } else {
        setError(message)
      }
    } finally {
      setPending(false)
    }
  }

  if (!token) {
    return (
      <>
        <AuthHeading
          title="Link expired"
          description="This reset link is missing or no longer valid. Request a new one."
        />
        <AuthLink href="/auth/forgot-password">Request a new link →</AuthLink>
      </>
    )
  }

  if (done) {
    return (
      <>
        <AuthHeading
          title="Password updated"
          description="Your password has been changed and you're signed in."
        />
        <AuthSubmit
          type="button"
          className="mt-0 w-full"
          onClick={() => router.push(destination)}
        >
          Continue to your account
        </AuthSubmit>
      </>
    )
  }

  return (
    <>
      <AuthHeading
        title="Reset password"
        description="Choose a new password for your account."
      />
      <form onSubmit={onSubmit} className="flex flex-col gap-4.5">
        <AuthField
          id="password"
          name="password"
          type="password"
          label="New password"
          placeholder="••••••••"
          autoComplete="new-password"
          minLength={MIN_LENGTH}
          required
        />
        <AuthField
          id="confirm"
          name="confirm"
          type="password"
          label="Confirm password"
          placeholder="••••••••"
          autoComplete="new-password"
          required
          error={error ?? undefined}
        />
        {needsCode && (
          <AuthField
            id="code"
            name="code"
            type="text"
            label="Two-factor code"
            placeholder="123456"
            autoComplete="one-time-code"
            required
          />
        )}
        <AuthSubmit type="submit" disabled={pending}>
          {pending ? "Saving…" : "Reset password"}
        </AuthSubmit>
      </form>
    </>
  )
}
