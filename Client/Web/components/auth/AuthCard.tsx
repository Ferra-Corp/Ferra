import type { ComponentProps, ReactNode } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { cn } from "@/lib/utils"
import { Corners } from "@/components/Corners"

export function AuthHeading({
  title,
  description,
}: {
  title: string
  description: ReactNode
}) {
  return (
    <>
      <h1 className="mb-2.5 text-[40px] leading-[1.05] tracking-[.01em] uppercase">
        {title}
      </h1>
      <p className="mb-8 text-[15px] leading-relaxed text-[rgba(var(--ink),.7)]">
        {description}
      </p>
    </>
  )
}

export const fieldClass =
  "h-[42px] rounded-[4px] border-[rgba(var(--ink),.2)] bg-[var(--fx-field)] px-3 text-[15px] shadow-none focus-visible:ring-2 focus-visible:ring-[var(--fx-accent)]"

export function AuthField({
  id,
  label,
  error,
  className,
  ...props
}: ComponentProps<typeof Input> & {
  id: string
  label: string
  error?: string
}) {
  return (
    <div className="grid gap-1.5">
      <Label htmlFor={id} className="text-[13px] font-medium">
        {label}
      </Label>
      <Input
        id={id}
        aria-invalid={!!error || undefined}
        className={cn(fieldClass, className)}
        {...props}
      />
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  )
}

export function AuthSubmit({
  children,
  className,
  ...props
}: ComponentProps<typeof Button>) {
  return (
    <Button
      className={cn(
        "relative mt-1.5 h-auto rounded-none border border-[var(--fx-accent)] bg-[var(--fx-accent)] px-6 py-3 font-condensed text-base font-semibold text-[#f2f2f3] hover:bg-[var(--fx-accent-hover)] active:bg-[var(--fx-accent-active)]",
        className
      )}
      {...props}
    >
      <Corners size="sm" />
      {children}
    </Button>
  )
}

export function AuthLink({
  href,
  children,
  className,
}: {
  href: string
  children: ReactNode
  className?: string
}) {
  return (
    <Link
      href={href}
      className={cn("link-accent text-[13px] font-semibold", className)}
    >
      {children}
    </Link>
  )
}

// Shared between the 2FA setup and challenge forms so a wrong code always
// reads clearly, whichever flow it happened in.
export function describeTwoFactorError(err: unknown): string {
  if (err instanceof Error) {
    if (err.message === "Invalid code")
      return "That code is incorrect. Check your authenticator app and try again."
    return err.message
  }
  return "That code didn’t work. Enter the current one from your app."
}
