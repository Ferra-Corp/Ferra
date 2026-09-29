"use client"

import {
  useState,
  type ComponentProps,
  type FormEvent,
  type ReactNode,
} from "react"
import { REGEXP_ONLY_DIGITS } from "input-otp"
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/_lib/Contexts/AuthContext"

const otpSlotClass =
  "h-11 flex-1 rounded-[4px] border border-[rgba(var(--ink),.2)] bg-transparent font-condensed text-xl font-semibold first:rounded-l-[4px] first:border-l last:rounded-r-[4px] data-[active=true]:border-[var(--fx-accent)] data-[active=true]:ring-2 data-[active=true]:ring-[var(--fx-accent)]"

export function Section({
  title,
  description,
  action,
  children,
}: {
  title: string
  description?: string
  action?: ReactNode
  children: ReactNode
}) {
  return (
    <section className="rounded-xl border border-[rgba(var(--ink),.12)] bg-[var(--fx-bg)] p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-[var(--fx-text)]">
            {title}
          </h2>
          {description && (
            <p className="mt-1 text-[13px] text-[rgba(var(--ink),.6)]">
              {description}
            </p>
          )}
        </div>
        {action}
      </div>
      <div className="mt-5">{children}</div>
    </section>
  )
}

export function Field({
  id,
  label,
  ...props
}: ComponentProps<typeof Input> & { id: string; label: string }) {
  return (
    <div className="grid gap-1.5">
      <Label htmlFor={id} className="text-[13px] font-medium">
        {label}
      </Label>
      <Input id={id} {...props} />
    </div>
  )
}

function OtpField({
  id,
  label,
  value,
  onChange,
  onComplete,
  error,
}: {
  id: string
  label: string
  value: string
  onChange: (value: string) => void
  onComplete?: (value: string) => void
  error?: string | null
}) {
  return (
    <div className="grid gap-2">
      <Label htmlFor={id} className="text-[13px] font-medium">
        {label}
      </Label>
      <InputOTP
        id={id}
        maxLength={6}
        pattern={REGEXP_ONLY_DIGITS}
        value={value}
        onChange={onChange}
        onComplete={onComplete}
        containerClassName="w-full max-w-xs"
      >
        <InputOTPGroup className="flex w-full gap-2">
          {Array.from({ length: 6 }, (_, i) => (
            <InputOTPSlot key={i} index={i} className={otpSlotClass} />
          ))}
        </InputOTPGroup>
      </InputOTP>
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  )
}

function RecoveryCodes({ codes }: { codes: string[] }) {
  const [copied, setCopied] = useState(false)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(codes.join("\n"))
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Clipboard access can fail — codes remain visible to copy manually.
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="grid max-w-sm grid-cols-2 gap-2 border border-[rgba(var(--ink),.15)] p-4 font-mono text-[13px]">
        {codes.map((code) => (
          <span key={code}>{code}</span>
        ))}
      </div>
      <Button onClick={copy} className="w-fit">
        {copied ? "Copied" : "Copy all codes"}
      </Button>
    </div>
  )
}

export function ChangePasswordSection({
  twoFactorConfigured,
}: {
  twoFactorConfigured: boolean
}) {
  const { changePassword } = useAuth()
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget
    const data = new FormData(form)
    const current_password = String(data.get("current_password") ?? "")
    const new_password = String(data.get("new_password") ?? "")
    const confirm = String(data.get("confirm") ?? "")
    const code = String(data.get("code") ?? "")

    if (new_password.length < 8) return setError("Use at least 8 characters.")
    if (new_password !== confirm) return setError("Passwords don’t match.")

    setPending(true)
    setError(null)
    setSuccess(false)
    try {
      await changePassword({
        current_password,
        new_password,
        ...(twoFactorConfigured ? { code } : {}),
      })
      setSuccess(true)
      form.reset()
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not change your password."
      )
    } finally {
      setPending(false)
    }
  }

  return (
    <Section title="Change password">
      <form onSubmit={onSubmit} className="flex max-w-sm flex-col gap-4">
        <Field
          id="current_password"
          name="current_password"
          type="password"
          label="Current password"
          autoComplete="current-password"
          required
        />
        <Field
          id="new_password"
          name="new_password"
          type="password"
          label="New password"
          autoComplete="new-password"
          minLength={8}
          required
        />
        <Field
          id="confirm"
          name="confirm"
          type="password"
          label="Confirm new password"
          autoComplete="new-password"
          required
        />
        {twoFactorConfigured && (
          <Field
            id="code"
            name="code"
            type="text"
            inputMode="numeric"
            label="Authentication code"
            placeholder="6-digit code"
            required
          />
        )}
        {error && <p className="text-xs text-destructive">{error}</p>}
        {success && (
          <p className="text-xs text-[var(--fx-accent)]">Password updated.</p>
        )}
        <Button type="submit" disabled={pending} className="w-fit">
          {pending ? "Saving…" : "Update password"}
        </Button>
      </form>
    </Section>
  )
}

function SetUpTwoFactor({
  onEnabled,
}: {
  onEnabled: (codes: string[]) => void
}) {
  const { enrollTwoFactor, confirmTwoFactor } = useAuth()
  const [enrollment, setEnrollment] = useState<{
    secret: string
    qr: string
  } | null>(null)
  const [enrolling, setEnrolling] = useState(false)
  const [enrollError, setEnrollError] = useState<string | null>(null)
  const [code, setCode] = useState("")
  const [confirmError, setConfirmError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  const startEnrollment = async () => {
    setEnrolling(true)
    setEnrollError(null)
    try {
      const result = await enrollTwoFactor()
      setEnrollment({ secret: result.secret, qr: result.qr_code_data_url })
    } catch (err) {
      setEnrollError(
        err instanceof Error ? err.message : "Could not start setup."
      )
    } finally {
      setEnrolling(false)
    }
  }

  const verify = async (value: string) => {
    if (value.length < 6) return setConfirmError("Enter all 6 digits.")
    setConfirmError(null)
    setPending(true)
    try {
      const result = await confirmTwoFactor(value)
      onEnabled(result.recovery_codes)
    } catch (err) {
      setConfirmError(
        err instanceof Error ? err.message : "That code didn’t work."
      )
      setCode("")
    } finally {
      setPending(false)
    }
  }

  if (enrollment) {
    return (
      <Section
        title="Set up two-factor"
        description="Scan this with your authenticator app, then enter the code it shows."
      >
        <div className="flex max-w-sm flex-col gap-4">
          <div className="flex justify-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={enrollment.qr}
              alt="Two-factor QR code"
              width={160}
              height={160}
              className="border border-[rgba(var(--ink),.15)]"
            />
          </div>
          <p className="text-center text-[13px] text-[rgba(var(--ink),.65)]">
            Can’t scan it? Enter this code manually:{" "}
            <span className="font-mono">{enrollment.secret}</span>
          </p>
          <OtpField
            id="setup-otp"
            label="Authentication code"
            value={code}
            onChange={(v) => {
              setCode(v)
              setConfirmError(null)
            }}
            onComplete={verify}
            error={confirmError}
          />
          <Button
            onClick={() => verify(code)}
            disabled={pending}
            className="w-fit"
          >
            {pending ? "Verifying…" : "Verify and enable"}
          </Button>
        </div>
      </Section>
    )
  }

  return (
    <Section
      title="Two-factor authentication"
      description="Not enabled. Add an extra layer of security to your account."
    >
      {enrollError && (
        <p className="mb-3 text-xs text-destructive">{enrollError}</p>
      )}
      <Button onClick={startEnrollment} disabled={enrolling}>
        {enrolling ? "Starting…" : "Set up two-factor"}
      </Button>
    </Section>
  )
}

function DisableTwoFactor() {
  const { disableTwoFactor } = useAuth()
  const [code, setCode] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  const disable = async (value: string) => {
    if (value.length < 6) return setError("Enter all 6 digits.")
    setError(null)
    setPending(true)
    try {
      await disableTwoFactor(value)
    } catch (err) {
      setError(err instanceof Error ? err.message : "That code didn’t work.")
      setCode("")
    } finally {
      setPending(false)
    }
  }

  return (
    <Section
      title="Two-factor authentication"
      description="Enabled. Enter a code to disable it."
    >
      <form
        onSubmit={(e) => {
          e.preventDefault()
          disable(code)
        }}
        className="flex max-w-sm flex-col gap-4"
      >
        <OtpField
          id="disable-otp"
          label="Authentication code"
          value={code}
          onChange={(v) => {
            setCode(v)
            setError(null)
          }}
          onComplete={disable}
          error={error}
        />
        <Button
          type="submit"
          variant="destructive"
          disabled={pending}
          className="w-fit"
        >
          {pending ? "Disabling…" : "Disable two-factor"}
        </Button>
      </form>
    </Section>
  )
}

export function TwoFactorSection({ configured }: { configured: boolean }) {
  const [justEnabledCodes, setJustEnabledCodes] = useState<string[] | null>(
    null
  )

  if (justEnabledCodes) {
    return (
      <Section
        title="Two-factor authentication"
        description="Enabled. Save these recovery codes — they won’t be shown again."
      >
        <div className="flex flex-col gap-4">
          <RecoveryCodes codes={justEnabledCodes} />
          <Button
            variant="outline"
            className="w-fit"
            onClick={() => setJustEnabledCodes(null)}
          >
            Done
          </Button>
        </div>
      </Section>
    )
  }

  return configured ? (
    <DisableTwoFactor />
  ) : (
    <SetUpTwoFactor onEnabled={setJustEnabledCodes} />
  )
}
