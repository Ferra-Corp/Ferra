"use client"

import { useState, type FormEvent } from "react"
import { Pencil } from "lucide-react"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/_lib/Contexts/AuthContext"
import { usePortalStaff } from "@/_lib/Contexts/PortalStaffContext"
import {
  ChangePasswordSection,
  Field,
  Section,
  TwoFactorSection,
} from "./AccountSecuritySettings"
import type { StaffProfile } from "@/_lib/Types/authentication.types"

function EditProfileModal({
  profile,
  canManageTitle,
}: {
  profile: StaffProfile
  canManageTitle: boolean
}) {
  const { updateStaff } = usePortalStaff()
  const { refreshSession } = useAuth()
  const [open, setOpen] = useState(false)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    const first_name = String(data.get("first_name") ?? "").trim()
    const last_name = String(data.get("last_name") ?? "").trim()
    const email = String(data.get("email") ?? "").trim()
    const job_title = String(data.get("job_title") ?? "").trim()

    setPending(true)
    setError(null)
    try {
      await updateStaff(profile.id, {
        first_name,
        last_name,
        email,
        ...(canManageTitle ? { job_title } : {}),
      })
      await refreshSession()
      setOpen(false)
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not update your profile."
      )
    } finally {
      setPending(false)
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next)
        if (next) setError(null)
      }}
    >
      <DialogTrigger
        render={
          <button
            type="button"
            aria-label="Edit profile"
            className="rounded-sm p-1.5 text-[rgba(var(--ink),.55)] transition-colors hover:bg-[rgba(var(--ink),.07)] hover:text-[var(--fx-text)]"
          />
        }
      >
        <Pencil className="h-4 w-4" />
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit profile</DialogTitle>
          <DialogDescription>Update your personal details.</DialogDescription>
        </DialogHeader>
        <form onSubmit={onSubmit} className="flex flex-col gap-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Field
              id="first_name"
              name="first_name"
              label="First name"
              defaultValue={profile.first_name}
              required
            />
            <Field
              id="last_name"
              name="last_name"
              label="Last name"
              defaultValue={profile.last_name}
              required
            />
          </div>
          <Field
            id="email"
            name="email"
            type="email"
            label="Email"
            defaultValue={profile.email}
            required
          />
          <div className="grid gap-1.5">
            <Field
              id="job_title"
              name="job_title"
              label="Job title"
              defaultValue={profile.job_title ?? ""}
              disabled={!canManageTitle}
              placeholder="Software Engineer"
            />
            {!canManageTitle && (
              <p className="text-[11px] text-[rgba(var(--ink),.5)]">
                Changing your job title needs the staff.title.manage
                permission — ask an admin.
              </p>
            )}
          </div>
          {error && <p className="text-xs text-destructive">{error}</p>}
          <DialogFooter>
            <DialogClose
              render={
                <Button type="button" variant="outline">
                  Cancel
                </Button>
              }
            />
            <Button type="submit" disabled={pending}>
              {pending ? "Saving…" : "Save changes"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function ProfileSection({
  profile,
  canManageTitle,
}: {
  profile: StaffProfile
  canManageTitle: boolean
}) {
  const initials =
    `${profile.first_name[0] ?? ""}${profile.last_name[0] ?? ""}`.toUpperCase()

  return (
    <Section
      title="Profile"
      action={
        <EditProfileModal profile={profile} canManageTitle={canManageTitle} />
      }
    >
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
        <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-[var(--fx-tint)] text-xl font-semibold text-[var(--fx-deep)]">
          {initials}
        </span>
        <div className="min-w-0">
          <p className="truncate text-xl font-semibold text-[var(--fx-text)]">
            {profile.first_name} {profile.last_name}
          </p>
          <p className="mt-0.5 text-[14px] text-[rgba(var(--ink),.6)]">
            {profile.job_title ?? "No title set"}
          </p>
          <p className="mt-0.5 text-[13px] text-[rgba(var(--ink),.5)]">
            {profile.email}
          </p>
          {profile.roles.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {profile.roles.map((role) => (
                <span key={role} className="tag-outline">
                  {role}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </Section>
  )
}

export function PortalAccountSettings() {
  const { session, loading } = useAuth()

  if (loading || session?.type !== "staff") return null

  const canManageTitle =
    session.profile.permissions.includes("staff.manage") ||
    session.profile.permissions.includes("staff.title.manage")

  return (
    <div className="flex flex-col gap-6">
      <div>
        <span className="eyebrow">Account</span>
        <h1 className="text-2xl font-semibold text-[var(--fx-text)]">
          My Account
        </h1>
      </div>
      <ProfileSection profile={session.profile} canManageTitle={canManageTitle} />
      <ChangePasswordSection
        twoFactorConfigured={session.profile.two_factor_configured}
      />
      <TwoFactorSection configured={session.profile.two_factor_configured} />
    </div>
  )
}
