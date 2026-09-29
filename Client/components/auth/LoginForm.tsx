"use client"

import { useState, type FormEvent } from "react"
import { useRouter } from "next/navigation"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { useAuth } from "@/_lib/Contexts/AuthContext"
import { AuthField, AuthHeading, AuthLink, AuthSubmit } from "./AuthCard"

type Role = "staff" | "client"

const roleButtonClass = (active: boolean) =>
  `flex-1 rounded-[4px] py-2 text-[13px] font-semibold transition-colors ${
    active
      ? "bg-[var(--fx-accent)] text-[#f2f2f3]"
      : "text-[var(--fx-text)] hover:bg-[rgba(var(--ink),.07)]"
  }`

export function LoginForm() {
  const router = useRouter()
  const { loginStaff, loginClient } = useAuth()
  const [role, setRole] = useState<Role>("staff")
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    const email = String(data.get("email") ?? "")
    const password = String(data.get("password") ?? "")
    setPending(true)
    setError(null)
    try {
      const result = await (role === "staff"
        ? loginStaff(email, password)
        : loginClient(email, password))

      if ("requires_2fa_setup" in result) {
        router.push(
          `/auth/two-factor-setup?token=${encodeURIComponent(result.setup_token)}&type=${role}`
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
          : "Those details didn’t match an account. Try again."
      )
      setPending(false)
    }
  }

  return (
    <>
      <AuthHeading
        title="Welcome back"
        description="Official Ferra portal login. Enter your details below."
      />
      <div className="mb-5 flex gap-1 rounded-[4px] border border-[rgba(var(--ink),.15)] bg-[var(--fx-field)] p-1">
        <button
          type="button"
          className={roleButtonClass(role === "staff")}
          onClick={() => setRole("staff")}
        >
          Staff
        </button>
        <button
          type="button"
          className={roleButtonClass(role === "client")}
          onClick={() => setRole("client")}
        >
          Client
        </button>
      </div>
      <form onSubmit={onSubmit} className="flex flex-col gap-[18px]">
        <AuthField
          id="email"
          name="email"
          type="email"
          label="Email"
          placeholder="you@company.com"
          autoComplete="email"
          required
        />
        <AuthField
          id="password"
          name="password"
          type="password"
          label="Password"
          placeholder="••••••••"
          autoComplete="current-password"
          required
          error={error ?? undefined}
        />
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Checkbox id="remember" name="remember" />
            <Label
              htmlFor="remember"
              className="cursor-pointer text-[13px] font-normal text-[rgba(var(--ink),.8)]"
            >
              Remember for 30 days
            </Label>
          </div>
          <AuthLink href={`/auth/forgot-password?type=${role}`}>
            Forgot password?
          </AuthLink>
        </div>
        <AuthSubmit type="submit" disabled={pending}>
          {pending ? "Signing in…" : "Sign in"}
        </AuthSubmit>
      </form>
    </>
  )
}
