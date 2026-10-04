"use client"

import { useState, type FormEvent } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { useAuth } from "@/_lib/Contexts/AuthContext"
import { AuthField, AuthHeading, AuthLink, AuthSubmit } from "./AuthCard"

const MIN_LENGTH = 8

export function AcceptInviteForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const token = searchParams.get("token")
  const isClient = searchParams.get("type") === "client"
  const { acceptStaffInvite, acceptClientInvite } = useAuth()
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!token) return

    const data = new FormData(e.currentTarget)
    const password = String(data.get("password") ?? "")
    const confirm = String(data.get("confirm") ?? "")

    if (password.length < MIN_LENGTH)
      return setError(`Use at least ${MIN_LENGTH} characters.`)
    if (password !== confirm) return setError("Passwords don’t match.")

    setError(null)
    setPending(true)
    try {
      const result = isClient
        ? await acceptClientInvite(
            token,
            password,
            String(data.get("company_name") ?? ""),
            String(data.get("contact_name") ?? "")
          )
        : await acceptStaffInvite(
            token,
            password,
            String(data.get("first_name") ?? ""),
            String(data.get("last_name") ?? "")
          )

      if ("requires_2fa_setup" in result) {
        router.push(
          `/auth/two-factor-setup?token=${encodeURIComponent(result.setup_token)}&type=${isClient ? "client" : "staff"}`
        )
        return
      }
      if ("requires_2fa_challenge" in result) {
        router.push(
          `/auth/two-factor?token=${encodeURIComponent(result.challenge_token)}`
        )
        return
      }
      router.push(result.type === "staff" ? "/portal" : "/client")
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not accept this invite. Try again."
      )
      setPending(false)
    }
  }

  if (!token) {
    return (
      <>
        <AuthHeading
          title="Link expired"
          description="This invite link is missing or no longer valid. Ask whoever invited you to send a new one."
        />
        <AuthLink href="/auth/login">← Back to sign in</AuthLink>
      </>
    )
  }

  return (
    <>
      <AuthHeading
        title="Accept your invite"
        description={
          isClient
            ? "Set a password and tell us a bit about your company to finish setting up your client account."
            : "Set a password and your name to finish setting up your staff account."
        }
      />
      <form onSubmit={onSubmit} className="flex flex-col gap-4.5">
        {isClient ? (
          <>
            <AuthField
              id="company_name"
              name="company_name"
              type="text"
              label="Company name"
              placeholder="Acme Inc."
              autoComplete="organization"
              required
            />
            <AuthField
              id="contact_name"
              name="contact_name"
              type="text"
              label="Contact name"
              placeholder="Jane Doe"
              autoComplete="name"
              required
            />
          </>
        ) : (
          <>
            <AuthField
              id="first_name"
              name="first_name"
              type="text"
              label="First name"
              placeholder="Jane"
              autoComplete="given-name"
              required
            />
            <AuthField
              id="last_name"
              name="last_name"
              type="text"
              label="Last name"
              placeholder="Doe"
              autoComplete="family-name"
              required
            />
          </>
        )}
        <AuthField
          id="password"
          name="password"
          type="password"
          label="Password"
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
        <AuthSubmit type="submit" disabled={pending}>
          {pending ? "Setting up…" : "Accept invite"}
        </AuthSubmit>
      </form>
    </>
  )
}
