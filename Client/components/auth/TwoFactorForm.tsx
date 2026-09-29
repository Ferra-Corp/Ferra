"use client"

import { useState, type FormEvent } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { REGEXP_ONLY_DIGITS } from "input-otp"
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp"
import { Label } from "@/components/ui/label"
import { useAuth } from "@/_lib/Contexts/AuthContext"
import {
  AuthHeading,
  AuthLink,
  AuthSubmit,
  describeTwoFactorError,
} from "./AuthCard"

const LENGTH = 6

const slotClass =
  "h-[52px] flex-1 rounded-[4px] border border-[rgba(var(--ink),.2)] bg-[var(--fx-field)] font-condensed text-[26px] font-semibold first:rounded-l-[4px] first:border-l last:rounded-r-[4px] data-[active=true]:border-[var(--fx-accent)] data-[active=true]:ring-2 data-[active=true]:ring-[var(--fx-accent)]"

export function TwoFactorForm() {
  const router = useRouter()
  const token = useSearchParams().get("token")
  const { verifyTwoFactorChallenge } = useAuth()
  const [code, setCode] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)
  const [verified, setVerified] = useState(false)

  const verify = async (value: string) => {
    if (!token) return
    if (value.length < LENGTH) return setError(`Enter all ${LENGTH} digits.`)
    setError(null)
    setPending(true)
    try {
      const result = await verifyTwoFactorChallenge(token, value)
      if (!("type" in result))
        throw new Error("Unexpected response from the server.")
      setVerified(true)
      setTimeout(
        () => router.push(result.type === "staff" ? "/portal" : "/client"),
        900
      )
    } catch (err) {
      setError(describeTwoFactorError(err))
      setCode("")
      setPending(false)
    }
  }

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    verify(code)
  }

  if (!token) {
    return (
      <>
        <AuthHeading
          title="Link expired"
          description="This sign-in step is missing or no longer valid. Sign in again to get a new one."
        />
        <AuthLink href="/auth/login">← Back to sign in</AuthLink>
      </>
    )
  }

  return (
    <>
      <AuthHeading
        title="Two-factor check"
        description="Enter the 6-digit code from your authenticator app."
      />
      {verified ? (
        <div className="flex items-center gap-2.5 border border-[rgba(89,128,166,.4)] bg-[rgba(89,128,166,.1)] px-4 py-3.5 text-sm">
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="var(--fx-accent)"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden
          >
            <path d="M20 6 9 17l-5-5" />
          </svg>
          Verified. Taking you to your dashboard…
        </div>
      ) : (
        <form onSubmit={onSubmit} className="flex flex-col gap-[18px]">
          <div className="grid gap-2">
            <Label htmlFor="otp" className="text-[13px] font-medium">
              Authentication code
            </Label>
            <InputOTP
              id="otp"
              maxLength={LENGTH}
              pattern={REGEXP_ONLY_DIGITS}
              value={code}
              onChange={(v) => {
                setCode(v)
                setError(null)
              }}
              onComplete={verify}
              autoFocus
              containerClassName="w-full"
              aria-invalid={!!error || undefined}
            >
              <InputOTPGroup className="flex w-full gap-2">
                {Array.from({ length: LENGTH }, (_, i) => (
                  <InputOTPSlot key={i} index={i} className={slotClass} />
                ))}
              </InputOTPGroup>
            </InputOTP>
            {error && <p className="text-xs text-destructive">{error}</p>}
          </div>
          <AuthSubmit type="submit" disabled={pending}>
            {pending ? "Verifying…" : "Verify"}
          </AuthSubmit>
          <AuthLink href="/auth/login" className="mt-1 text-center">
            ← Back to sign in
          </AuthLink>
        </form>
      )}
    </>
  )
}
