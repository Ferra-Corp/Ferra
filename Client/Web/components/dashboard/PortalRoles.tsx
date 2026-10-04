"use client"

import { useEffect, useMemo, useState, type FormEvent } from "react"
import {
  ChevronDown,
  ChevronRight,
  Pencil,
  Plus,
  ShieldCheck,
  Trash2,
  UserMinus,
  UserPlus,
} from "lucide-react"
import { usePortalRole } from "@/_lib/Contexts/PortalRoleContext"
import { usePortalPermission } from "@/_lib/Contexts/PortalPermissionContext"
import { usePortalStaff } from "@/_lib/Contexts/PortalStaffContext"
import { useAuth } from "@/_lib/Contexts/AuthContext"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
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
import type {
  createRoleDTO,
  Role,
  RoleUser,
  updateRoleDTO,
} from "@/_lib/Types/role.types"

const selectClass =
  "h-8 min-w-0 max-w-[220px] truncate rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"

const textareaClass =
  "w-full min-w-0 resize-y rounded-lg border border-input bg-transparent px-2.5 py-1.5 text-[13px] leading-relaxed transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"

function RoleFormDialog({
  open,
  onOpenChange,
  role,
  onSubmit,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  role: Role | null
  onSubmit: (dto: createRoleDTO | updateRoleDTO) => Promise<void>
}) {
  const [name, setName] = useState("")
  const [groupName, setGroupName] = useState("")
  const [description, setDescription] = useState("")
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!open) return

    setName(role?.name ?? "")
    setGroupName(role?.group_name ?? "staff")
    setDescription(role?.description ?? "")
    setError(null)
  }, [open, role])

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!name.trim()) return setError("Name is required.")
    if (!groupName.trim()) return setError("Group is required.")
    if (!description.trim()) return setError("Description is required.")

    setError(null)
    setPending(true)
    try {
      await onSubmit({
        name: name.trim(),
        group_name: groupName.trim(),
        description: description.trim(),
      })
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
          <DialogTitle>{role ? "Edit role" : "New role"}</DialogTitle>
          <DialogDescription>
            {role
              ? "Update this role's details."
              : "Define a new role — attach permissions to it afterward."}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="flex flex-col gap-3">
          <div className="grid gap-1.5">
            <Label htmlFor="role-name" className="text-[13px] font-medium">
              Name
            </Label>
            <Input
              id="role-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="finance_lead"
            />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="role-group" className="text-[13px] font-medium">
              Group
            </Label>
            <Input
              id="role-group"
              value={groupName}
              onChange={(e) => setGroupName(e.target.value)}
              placeholder="staff"
            />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="role-description" className="text-[13px] font-medium">
              Description
            </Label>
            <textarea
              id="role-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
              placeholder="What this role is for…"
              className={textareaClass}
            />
          </div>
          {error && <p className="text-xs text-destructive">{error}</p>}
          <DialogFooter className="mt-2">
            <DialogClose render={<Button type="button" variant="outline" />}>
              Cancel
            </DialogClose>
            <Button type="submit" disabled={pending}>
              {pending ? "Saving…" : role ? "Save changes" : "Create role"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function DeleteRoleButton({
  name,
  onConfirm,
}: {
  name: string
  onConfirm: () => void
}) {
  const [open, setOpen] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  const handleConfirm = async () => {
    setError(null)
    setPending(true)
    try {
      await onConfirm()
      setOpen(false)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete.")
    } finally {
      setPending(false)
    }
  }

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
          <DialogDescription>
            This can’t be undone. A role that's still assigned to staff can't be
            deleted — remove them from it first.
          </DialogDescription>
        </DialogHeader>
        {error && <p className="text-xs text-destructive">{error}</p>}
        <DialogFooter>
          <DialogClose render={<Button type="button" variant="outline" />}>
            Cancel
          </DialogClose>
          <Button
            type="button"
            variant="destructive"
            onClick={handleConfirm}
            disabled={pending}
          >
            {pending ? "Deleting…" : "Delete"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function RolePermissionsPanel({
  role,
  canManage,
  onToggle,
}: {
  role: Role & { permissions: string[] }
  canManage: boolean
  onToggle: (permissionId: string, attached: boolean) => void
}) {
  const { permissions, loading } = usePortalPermission()

  const groups = useMemo(() => {
    const byGroup = new Map<string, typeof permissions>()
    for (const permission of permissions) {
      const prefix = permission.name.split(".")[0]
      const list = byGroup.get(prefix)
      if (list) list.push(permission)
      else byGroup.set(prefix, [permission])
    }
    return Array.from(byGroup.entries()).sort((a, b) => a[0].localeCompare(b[0]))
  }, [permissions])

  if (loading) return <p className="text-[13px] text-[rgba(var(--ink),.5)]">Loading…</p>

  return (
    <div className="grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-3">
      {groups.map(([prefix, groupPermissions]) => (
        <div key={prefix} className="flex flex-col gap-1.5">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-[rgba(var(--ink),.45)]">
            {prefix}
          </p>
          {groupPermissions.map((permission) => {
            const attached = role.permissions.includes(permission.name)

            return (
              <label
                key={permission.id}
                className="flex items-start gap-2 text-[12.5px] text-[var(--fx-text)]"
                title={permission.description}
              >
                <Checkbox
                  checked={attached}
                  disabled={!canManage}
                  onCheckedChange={() => onToggle(permission.id, attached)}
                  className="mt-0.5"
                />
                {permission.name}
              </label>
            )
          })}
        </div>
      ))}
    </div>
  )
}

function RoleUsersPanel({
  roleId,
  canManage,
}: {
  roleId: string
  canManage: boolean
}) {
  const { fetchUsersForRole, assignUserToRole, removeUserFromRole } = usePortalRole()
  const { staffList } = usePortalStaff()
  const [users, setUsers] = useState<RoleUser[] | null>(null)
  const [assigneeId, setAssigneeId] = useState("")
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const reload = () => {
    fetchUsersForRole(roleId)
      .then(setUsers)
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load"))
  }

  useEffect(() => {
    reload()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roleId])

  const assignedIds = useMemo(() => new Set((users ?? []).map((u) => u.id)), [users])
  const assignable = staffList.filter((s) => !assignedIds.has(s.id))

  useEffect(() => {
    if (!assigneeId && assignable[0]) setAssigneeId(assignable[0].id)
  }, [assignable, assigneeId])

  const handleAssign = async (e: FormEvent) => {
    e.preventDefault()
    if (!assigneeId) return

    setError(null)
    setPending(true)
    try {
      await assignUserToRole(roleId, assigneeId)
      setAssigneeId("")
      reload()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not assign.")
    } finally {
      setPending(false)
    }
  }

  const handleRemove = async (userId: string) => {
    setError(null)
    try {
      await removeUserFromRole(roleId, userId)
      reload()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not remove.")
    }
  }

  return (
    <div className="flex flex-col gap-2">
      {users === null ? (
        <p className="text-[13px] text-[rgba(var(--ink),.5)]">Loading…</p>
      ) : users.length === 0 ? (
        <p className="text-[13px] text-[rgba(var(--ink),.5)]">
          No staff assigned this role yet.
        </p>
      ) : (
        users.map((user) => (
          <div
            key={user.id}
            className="flex items-center gap-3 rounded-lg border border-[rgba(var(--ink),.1)] bg-[rgba(var(--ink),.02)] px-4 py-2"
          >
            <p className="min-w-0 flex-1 truncate text-[13px] text-[var(--fx-text)]">
              {user.first_name} {user.last_name}
              {user.email && (
                <span className="text-[rgba(var(--ink),.5)]"> · {user.email}</span>
              )}
            </p>
            {canManage && (
              <button
                type="button"
                aria-label={`Remove ${user.first_name} from this role`}
                title="Remove"
                onClick={() => handleRemove(user.id)}
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[rgba(var(--ink),.5)] transition-colors hover:bg-destructive/10 hover:text-destructive"
              >
                <UserMinus className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        ))
      )}

      {canManage && assignable.length > 0 && (
        <form onSubmit={handleAssign} className="flex items-center gap-2 pt-1">
          <select
            value={assigneeId}
            onChange={(e) => setAssigneeId(e.target.value)}
            className={`${selectClass} flex-1`}
          >
            {assignable.map((s) => (
              <option key={s.id} value={s.id}>
                {s.first_name} {s.last_name}
              </option>
            ))}
          </select>
          <Button type="submit" variant="outline" disabled={pending}>
            <UserPlus className="h-3.5 w-3.5" />
            Assign
          </Button>
        </form>
      )}
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  )
}

export function PortalRoles() {
  const { session } = useAuth()
  const {
    roles,
    loading,
    error,
    fetchRoles,
    createRole,
    updateRole,
    deleteRole,
    attachPermission,
    detachPermission,
  } = usePortalRole()
  const { fetchPermissions } = usePortalPermission()
  const { fetchStaffList } = usePortalStaff()
  const [expanded, setExpanded] = useState<Set<string>>(new Set())
  const [formOpen, setFormOpen] = useState(false)
  const [editingRole, setEditingRole] = useState<Role | null>(null)

  const permissions =
    session?.type === "staff" ? session.profile.permissions : []
  const canManage = permissions.includes("rbac.manage")

  useEffect(() => {
    fetchRoles()
    fetchPermissions()
    fetchStaffList()
  }, [fetchRoles, fetchPermissions, fetchStaffList])

  const sorted = useMemo(
    () => [...roles].sort((a, b) => a.name.localeCompare(b.name)),
    [roles]
  )

  const toggleExpanded = (id: string) => {
    setExpanded((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const openCreate = () => {
    setEditingRole(null)
    setFormOpen(true)
  }

  const openEdit = (role: Role) => {
    setEditingRole(role)
    setFormOpen(true)
  }

  const handleSubmit = async (dto: createRoleDTO | updateRoleDTO) => {
    if (editingRole) await updateRole(editingRole.id, dto as updateRoleDTO)
    else await createRole(dto as createRoleDTO)
  }

  const handleTogglePermission = (
    roleId: string,
    permissionId: string,
    attached: boolean
  ) => {
    if (attached) detachPermission(roleId, permissionId)
    else attachPermission(roleId, permissionId)
  }

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        eyebrow="HR"
        title="Roles & Permissions"
        description="Define roles, attach permissions to them, and assign staff — everyone with a login gets access through a role here."
        action={
          canManage && (
            <Button type="button" onClick={openCreate}>
              <Plus className="h-4 w-4" />
              New role
            </Button>
          )
        }
      />

      {error && <p className="text-xs text-destructive">{error}</p>}

      {loading ? (
        <p className="text-[15px] text-[rgba(var(--ink),.65)]">Loading…</p>
      ) : sorted.length === 0 ? (
        <p className="text-[15px] text-[rgba(var(--ink),.65)]">No roles yet.</p>
      ) : (
        <div className="flex flex-col gap-2">
          {sorted.map((role) => {
            const isOpen = expanded.has(role.id)

            return (
              <div
                key={role.id}
                className="rounded-xl border border-[rgba(var(--ink),.12)] bg-[var(--fx-bg)]"
              >
                <div className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:gap-4">
                  <div className="flex min-w-0 items-center gap-4 sm:flex-1">
                    <button
                      type="button"
                      aria-label={isOpen ? "Collapse" : "Expand"}
                      onClick={() => toggleExpanded(role.id)}
                      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[rgba(var(--ink),.5)] transition-colors hover:bg-[rgba(var(--ink),.07)]"
                    >
                      {isOpen ? (
                        <ChevronDown className="h-4 w-4" />
                      ) : (
                        <ChevronRight className="h-4 w-4" />
                      )}
                    </button>
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[rgba(var(--ink),.06)] text-[rgba(var(--ink),.6)]">
                      <ShieldCheck className="h-4 w-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[14px] font-medium text-[var(--fx-text)]">
                        {role.name}
                      </p>
                      <p className="mt-0.5 truncate text-[12px] text-[rgba(var(--ink),.5)]">
                        {role.group_name} · {role.description}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 sm:flex-nowrap sm:gap-4">
                    <span className="tag-outline shrink-0">
                      {role.permissions.length} permission
                      {role.permissions.length === 1 ? "" : "s"}
                    </span>
                    {canManage && (
                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          type="button"
                          aria-label={`Edit ${role.name}`}
                          title="Edit"
                          onClick={() => openEdit(role)}
                          className="flex h-8 w-8 items-center justify-center rounded-full text-[rgba(var(--ink),.5)] transition-colors hover:bg-[rgba(var(--ink),.07)] hover:text-[var(--fx-text)]"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <DeleteRoleButton
                          name={role.name}
                          onConfirm={() => deleteRole(role.id)}
                        />
                      </div>
                    )}
                  </div>
                </div>

                {isOpen && (
                  <div className="ml-4 flex flex-col gap-5 border-l border-[rgba(var(--ink),.12)] py-4 pl-4 sm:ml-[52px]">
                    <div>
                      <p className="mb-2 text-[12px] font-medium text-[rgba(var(--ink),.6)]">
                        Permissions
                      </p>
                      <RolePermissionsPanel
                        role={role}
                        canManage={canManage}
                        onToggle={(permissionId, attached) =>
                          handleTogglePermission(role.id, permissionId, attached)
                        }
                      />
                    </div>
                    <div>
                      <p className="mb-2 text-[12px] font-medium text-[rgba(var(--ink),.6)]">
                        Staff with this role
                      </p>
                      <RoleUsersPanel roleId={role.id} canManage={canManage} />
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}

      <RoleFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        role={editingRole}
        onSubmit={handleSubmit}
      />
    </div>
  )
}
