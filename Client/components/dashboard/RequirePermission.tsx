"use client"

import { ShieldAlert } from "lucide-react"
import { useAuth } from "@/_lib/Contexts/AuthContext"

export function RequirePermission({
  anyOf,
  children,
}: {
  anyOf: string[]
  children: React.ReactNode
}) {
  const { session } = useAuth()
  const permissions = session?.type === "staff" ? session.profile.permissions : []
  const allowed = anyOf.some((p) => permissions.includes(p))

  if (!allowed) {
    return (
      <div className="flex flex-col items-center gap-3 py-24 text-center">
        <ShieldAlert className="h-8 w-8 text-[rgba(var(--ink),.4)]" />
        <p className="text-[15px] font-medium text-[var(--fx-text)]">
          You don&apos;t have access to this page
        </p>
        <p className="max-w-sm text-[13px] text-[rgba(var(--ink),.6)]">
          Ask an admin to grant you the required permission if you believe you
          should be able to see this.
        </p>
      </div>
    )
  }

  return <>{children}</>
}
