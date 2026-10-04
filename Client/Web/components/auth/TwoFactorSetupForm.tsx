"use client"

import { useEffect, useRef, useState, type FormEvent } from "react"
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

export function TwoFactorSetupForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const token = searchParams.get("token")
  const isClient = searchParams.get("type") === "client"
  const { enrollTwoFactor, confirmTwoFactor, skipTwoFactorSetup } = useAuth()
  const enrolled = useRef(false)

  const [secret, setSecret] = useState<string | null>(null)
  const [qrCodeDataUrl, setQrCodeDataUrl] = useState<string | null>(null)
  const [enrollError, setEnrollError] = useState<string | null>(null)
  const [code, setCode] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)
  const [skipping, setSkipping] = useState(false)
  const [recoveryCodes, setRecoveryCodes] = useState<string[] | null>(null)
  const [destination, setDestination] = useState<"/portal" | "/client">(
    "/portal"
  )
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!token || enrolled.current) return
    enrolled.current = true
    enrollTwoFactor(token)
      .then((result) => {
        setSecret(result.secret)
        setQrCodeDataUrl(result.qr_code_data_url)
      })
      .catch((err) =>
        setEnrollError(
          err instanceof Error
            ? err.message
            : "Could not start two-factor setup."
        )
      )
    // Only once, on mount — enrolling twice would issue a second, different secret.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token])

  const verify = async (value: string) => {
    if (!token) return
    if (value.length < LENGTH) return setError(`Enter all ${LENGTH} digits.`)
    setError(null)
    setPending(true)
    try {
      const result = await confirmTwoFactor(value, token)
      setDestination(result.type === "staff" ? "/portal" : "/client")
      setRecoveryCodes(result.recovery_codes)
    } catch (err) {
      setError(describeTwoFactorError(err))
      setCode("")
    } finally {
      setPending(false)
    }
  }

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    verify(code)
  }

  const handleSkip = async () => {
    if (!token) return
    setError(null)
    setSkipping(true)
    try {
      await skipTwoFactorSetup(token)
      router.push("/client")
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not skip setup right now. Try again."
      )
      setSkipping(false)
    }
  }

  const copyRecoveryCodes = async () => {
    if (!recoveryCodes) return
    try {
      await navigator.clipboard.writeText(recoveryCodes.join("\n"))
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Clipboard access can fail (permissions, insecure context) — codes are still visible to copy manually.
    }
  }

  if (!token) {
    return (
      <>
        <AuthHeading
          title="Link expired"
          description="This setup link is missing or no longer valid. Sign in again to get a new one."
        />
        <AuthLink href="/auth/login">← Back to sign in</AuthLink>
      </>
    )
  }

  if (recoveryCodes) {
    return (
      <>
        <AuthHeading
          title="Save your recovery codes"
          description="Each code can be used once if you lose access to your authenticator. They won’t be shown again."
        />
        <div className="mb-5 grid grid-cols-2 gap-2 border border-[rgba(var(--ink),.15)] bg-[var(--fx-field)] p-4 font-mono text-[13px]">
          {recoveryCodes.map((rc) => (
            <span key={rc}>{rc}</span>
          ))}
        </div>
        <div className="flex flex-col gap-3">
          <AuthSubmit
            type="button"
            onClick={copyRecoveryCodes}
            className="mt-0"
          >
            {copied ? "Copied" : "Copy all codes"}
          </AuthSubmit>
          <AuthSubmit
            type="button"
            onClick={() => router.push(destination)}
            className="mt-0"
          >
            {destination === "/portal"
              ? "Continue to portal"
              : "Continue to your dashboard"}
          </AuthSubmit>
        </div>
      </>
    )
  }

  return (
    <>
      <AuthHeading
        title="Set up two-factor"
        description={
          isClient
            ? "Scan this QR code with your authenticator app, then enter the 6-digit code it shows. You can also skip this and set it up later from your account settings."
            : "Scan this QR code with your authenticator app, then enter the 6-digit code it shows."
        }
      />
      {enrollError ? (
        <p className="text-xs text-destructive">{enrollError}</p>
      ) : !qrCodeDataUrl ? (
        <p className="text-[15px] text-[rgba(var(--ink),.65)]">
          Preparing your setup…
        </p>
      ) : (
        <form onSubmit={onSubmit} className="flex flex-col gap-[18px]">
          <div className="flex justify-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={qrCodeDataUrl}
              alt="Two-factor QR code"
              width={180}
              height={180}
              className="border border-[rgba(var(--ink),.15)]"
            />
          </div>
          <p className="text-center text-[13px] text-[rgba(var(--ink),.65)]">
            Can’t scan it? Enter this code manually:{" "}
            <span className="font-mono">{secret}</span>
          </p>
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
          <AuthSubmit type="submit" disabled={pending || skipping}>
            {pending ? "Verifying…" : "Verify and enable"}
          </AuthSubmit>
          {isClient && (
            <button
              type="button"
              onClick={handleSkip}
              disabled={pending || skipping}
              className="link-accent text-center text-[13px] font-semibold disabled:opacity-60"
            >
              {skipping ? "Skipping…" : "Skip for now →"}
            </button>
          )}
          <AuthLink href="/auth/login" className="mt-1 text-center">
            ← Back to sign in
          </AuthLink>
        </form>
      )}
    </>
  )
}
