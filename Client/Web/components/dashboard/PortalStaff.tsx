"use client"

import { useEffect, useMemo, useState, type FormEvent } from "react"
import { Check, Copy, Pencil, Power, Trash2, UserPlus, Users } from "lucide-react"
import { usePortalStaff, type InviteStaffResult } from "@/_lib/Contexts/PortalStaffContext"
import { useAuth } from "@/_lib/Contexts/AuthContext"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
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
import { PageHeader } from "./PageHeader"
import { StatusBadge } from "./StatusBadge"
import type { StaffWithRoles, updateStaffDTO } from "@/_lib/Types/user.types"

const selectClass =
  "h-8 min-w-0 max-w-[220px] truncate rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"

type StatusFilter = "all" | "active" | "inactive"
type RoleOption = { id: string; name: string }

function StaffFormDialog({
  open,
  onOpenChange,
  staff,
  canManageStaff,
  canManageTitle,
  onSubmit,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  staff: StaffWithRoles | null
  canManageStaff: boolean
  canManageTitle: boolean
  onSubmit: (dto: updateStaffDTO) => Promise<void>
}) {
  const [firstName, setFirstName] = useState("")
  const [lastName, setLastName] = useState("")
  const [email, setEmail] = useState("")
  const [jobTitle, setJobTitle] = useState("")
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!open || !staff) return

    setFirstName(staff.first_name)
    setLastName(staff.last_name)
    setEmail(staff.email ?? "")
    setJobTitle(staff.job_title ?? "")
    setError(null)
  }, [open, staff])

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    const dto: updateStaffDTO = {}

    if (canManageStaff) {
      if (!firstName.trim()) return setError("First name is required.")
      if (!lastName.trim()) return setError("Last name is required.")
      if (!email.trim()) return setError("Email is required.")

      dto.first_name = firstName.trim()
      dto.last_name = lastName.trim()
      dto.email = email.trim()
    }
    if (canManageTitle) dto.job_title = jobTitle.trim()

    setError(null)
    setPending(true)
    try {
      await onSubmit(dto)
      onOpenChange(false)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save.")
    } finally {
      setPending(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit staff member</DialogTitle>
          <DialogDescription>
            {canManageStaff
              ? "Update this staff member's details."
              : "You can update this staff member's job title."}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="flex flex-col gap-3">
          {canManageStaff && (
            <>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="grid gap-1.5">
                  <Label htmlFor="staff-first-name" className="text-[13px] font-medium">
                    First name
                  </Label>
                  <Input
                    id="staff-first-name"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                  />
                </div>
                <div className="grid gap-1.5">
                  <Label htmlFor="staff-last-name" className="text-[13px] font-medium">
                    Last name
                  </Label>
                  <Input
                    id="staff-last-name"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                  />
                </div>
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="staff-email" className="text-[13px] font-medium">
                  Email
                </Label>
                <Input
                  id="staff-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </>
          )}
          <div className="grid gap-1.5">
            <Label htmlFor="staff-job-title" className="text-[13px] font-medium">
              Job title
            </Label>
            <Input
              id="staff-job-title"
              value={jobTitle}
              onChange={(e) => setJobTitle(e.target.value)}
              disabled={!canManageTitle}
              placeholder="Software Engineer"
            />
          </div>
          {error && <p className="text-xs text-destructive">{error}</p>}
          <DialogFooter className="mt-2">
            <DialogClose render={<Button type="button" variant="outline" />}>
              Cancel
            </DialogClose>
            <Button type="submit" disabled={pending}>
              {pending ? "Saving…" : "Save changes"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function DeleteStaffButton({
  name,
  onConfirm,
}: {
  name: string
  onConfirm: () => void
}) {
  const [open, setOpen] = useState(false)

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <button
            type="button"
            aria-label={`Delete ${name}`}
            title="Delete"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[rgba(var(--ink),.5)] transition-colors hover:bg-destructive/10 hover:text-destructive"
          />
        }
      >
        <Trash2 className="h-4 w-4" />
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Delete “{name}”?</DialogTitle>
          <DialogDescription>This can’t be undone.</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose render={<Button type="button" variant="outline" />}>
            Cancel
          </DialogClose>
          <Button type="button" variant="destructive" onClick={onConfirm}>
            Delete
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function InviteStaffDialog({
  open,
  onOpenChange,
  roles,
  onInvite,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  roles: RoleOption[]
  onInvite: (email: string, roleId: string) => Promise<InviteStaffResult>
}) {
  const [email, setEmail] = useState("")
  const [roleId, setRoleId] = useState("")
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<InviteStaffResult | null>(null)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!open) return

    setEmail("")
    setRoleId(roles[0]?.id ?? "")
    setError(null)
    setResult(null)
    setCopied(false)
  }, [open, roles])

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!email.trim()) return setError("Email is required.")
    if (!roleId) return setError("A role is required.")

    setError(null)
    setPending(true)
    try {
      const inviteResult = await onInvite(email.trim(), roleId)
      setResult(inviteResult)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send invite.")
    } finally {
      setPending(false)
    }
  }

  const copyLink = async () => {
    if (!result) return
    try {
      await navigator.clipboard.writeText(result.invite_link)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Clipboard access can fail silently (e.g. insecure context) — the link is
      // still visible and selectable, so this isn't fatal.
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Invite staff member</DialogTitle>
          <DialogDescription>
            {result
              ? "Invite sent — share this link if email delivery doesn't land."
              : "Send an invite to join the Ferra Portal with a given role."}
          </DialogDescription>
        </DialogHeader>

        {result ? (
          <div className="flex flex-col gap-3">
            <p className="text-[13px] text-[rgba(var(--ink),.65)]">
              {result.email_sent
                ? "The invite email was sent successfully."
                : "The invite email could not be sent — share the link below directly."}
            </p>
            <div className="flex items-center gap-2 rounded-lg border border-[rgba(var(--ink),.12)] bg-[rgba(var(--ink),.03)] px-3 py-2">
              <p className="min-w-0 flex-1 truncate text-[12px] text-[var(--fx-text)]">
                {result.invite_link}
              </p>
              <button
                type="button"
                aria-label="Copy invite link"
                title="Copy link"
                onClick={copyLink}
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[rgba(var(--ink),.5)] transition-colors hover:bg-[rgba(var(--ink),.07)] hover:text-[var(--fx-text)]"
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              </button>
            </div>
            <DialogFooter className="mt-2">
              <DialogClose render={<Button type="button" />}>Done</DialogClose>
            </DialogFooter>
          </div>
        ) : (
          <form onSubmit={submit} className="flex flex-col gap-3">
            <div className="grid gap-1.5">
              <Label htmlFor="invite-email" className="text-[13px] font-medium">
                Email
              </Label>
              <Input
                id="invite-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="new.hire@ferracorp.com"
              />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="invite-role" className="text-[13px] font-medium">
                Role
              </Label>
              <select
                id="invite-role"
                value={roleId}
                onChange={(e) => setRoleId(e.target.value)}
                className={selectClass}
              >
                {roles.length === 0 && <option value="">No roles yet</option>}
                {roles.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name}
                  </option>
                ))}
              </select>
            </div>
            {error && <p className="text-xs text-destructive">{error}</p>}
            <DialogFooter className="mt-2">
              <DialogClose render={<Button type="button" variant="outline" />}>
                Cancel
              </DialogClose>
              <Button type="submit" disabled={pending}>
                {pending ? "Sending…" : "Send invite"}
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  )
}

export function PortalStaff() {
  const { session } = useAuth()
  const {
    staffList,
    loading,
    error,
    fetchStaffList,
    updateStaff,
    activateStaff,
    deactivateStaff,
    deleteStaff,
    inviteStaff,
  } = usePortalStaff()
  const [roles, setRoles] = useState<RoleOption[]>([])
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all")
  const [formOpen, setFormOpen] = useState(false)
  const [editingStaff, setEditingStaff] = useState<StaffWithRoles | null>(null)
  const [inviteOpen, setInviteOpen] = useState(false)

  const permissions =
    session?.type === "staff" ? session.profile.permissions : []
  const canManageStaff = permissions.includes("staff.manage")
  const canManageTitle = canManageStaff || permissions.includes("staff.title.manage")
  const canInvite = permissions.includes("staff.invite")

  useEffect(() => {
    fetchStaffList(
      statusFilter === "all"
        ? undefined
        : { is_active: statusFilter === "active" }
    )
  }, [fetchStaffList, statusFilter])

  useEffect(() => {
    if (!canInvite) return

    fetch("/api/portal/roles")
      .then((r) => (r.ok ? r.json() : []))
      .then((list: RoleOption[]) => setRoles(list))
      .catch(() => {})
  }, [canInvite])

  const sorted = useMemo(
    () =>
      [...staffList].sort((a, b) =>
        `${a.first_name} ${a.last_name}`.localeCompare(`${b.first_name} ${b.last_name}`)
      ),
    [staffList]
  )

  const openEdit = (staff: StaffWithRoles) => {
    setEditingStaff(staff)
    setFormOpen(true)
  }

  const handleSubmit = async (dto: updateStaffDTO) => {
    if (editingStaff) await updateStaff(editingStaff.id, dto)
  }

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        eyebrow="HR"
        title="Staff"
        description="Everyone with a Ferra Portal login — roles are assigned from Roles & Permissions."
        action={
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
              className={selectClass}
            >
              <option value="all">All staff</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
            {canInvite && (
              <Button type="button" onClick={() => setInviteOpen(true)}>
                <UserPlus className="h-4 w-4" />
                Invite staff
              </Button>
            )}
          </div>
        }
      />

      {error && <p className="text-xs text-destructive">{error}</p>}

      {loading ? (
        <p className="text-[15px] text-[rgba(var(--ink),.65)]">Loading…</p>
      ) : sorted.length === 0 ? (
        <p className="text-[15px] text-[rgba(var(--ink),.65)]">No staff yet.</p>
      ) : (
        <div className="flex flex-col gap-2">
          {sorted.map((staff) => (
            <div
              key={staff.id}
              className="flex flex-col gap-3 rounded-xl border border-[rgba(var(--ink),.12)] bg-[var(--fx-bg)] px-5 py-4 sm:flex-row sm:items-center sm:gap-4"
            >
              <div className="flex min-w-0 items-center gap-4 sm:flex-1">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[rgba(var(--ink),.06)] text-[rgba(var(--ink),.6)]">
                  <Users className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[14px] font-medium text-[var(--fx-text)]">
                    {staff.first_name} {staff.last_name}
                  </p>
                  <p className="mt-0.5 truncate text-[12px] text-[rgba(var(--ink),.5)]">
                    {staff.job_title ?? "No title"}
                    {staff.email ? ` · ${staff.email}` : ""}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-3 sm:flex-nowrap sm:gap-4">
                <div className="hidden shrink-0 items-center gap-1 sm:flex">
                  {staff.roles.length === 0 ? (
                    <span className="tag-outline">No role</span>
                  ) : (
                    staff.roles.map((role) => (
                      <span key={role} className="tag-outline">
                        {role}
                      </span>
                    ))
                  )}
                </div>
                <StatusBadge
                  label={staff.is_active ? "Active" : "Inactive"}
                  tone={staff.is_active ? "positive" : "negative"}
                />
                <div className="flex shrink-0 items-center gap-1">
                  {canManageStaff && (
                    <button
                      type="button"
                      aria-label={
                        staff.is_active
                          ? `Deactivate ${staff.first_name}`
                          : `Activate ${staff.first_name}`
                      }
                      title={staff.is_active ? "Deactivate" : "Activate"}
                      onClick={() =>
                        staff.is_active
                          ? deactivateStaff(staff.id)
                          : activateStaff(staff.id)
                      }
                      className="flex h-8 w-8 items-center justify-center rounded-full text-[rgba(var(--ink),.5)] transition-colors hover:bg-[rgba(var(--ink),.07)] hover:text-[var(--fx-text)]"
                    >
                      <Power className="h-4 w-4" />
                    </button>
                  )}
                  {canManageTitle && (
                    <button
                      type="button"
                      aria-label={`Edit ${staff.first_name}`}
                      title="Edit"
                      onClick={() => openEdit(staff)}
                      className="flex h-8 w-8 items-center justify-center rounded-full text-[rgba(var(--ink),.5)] transition-colors hover:bg-[rgba(var(--ink),.07)] hover:text-[var(--fx-text)]"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                  )}
                  {canManageStaff && (
                    <DeleteStaffButton
                      name={`${staff.first_name} ${staff.last_name}`}
                      onConfirm={() => deleteStaff(staff.id)}
                    />
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <StaffFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        staff={editingStaff}
        canManageStaff={canManageStaff}
        canManageTitle={canManageTitle}
        onSubmit={handleSubmit}
      />
      <InviteStaffDialog
        open={inviteOpen}
        onOpenChange={setInviteOpen}
        roles={roles}
        onInvite={inviteStaff}
      />
    </div>
  )
}
