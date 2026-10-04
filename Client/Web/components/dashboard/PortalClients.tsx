"use client"

import { useEffect, useMemo, useState, type FormEvent } from "react"
import { Building2, Check, Copy, Pencil, Power, Trash2, UserPlus } from "lucide-react"
import {
  usePortalClient,
  type InviteClientResult,
} from "@/_lib/Contexts/PortalClientContext"
import { useAuth } from "@/_lib/Contexts/AuthContext"
import { formatDate } from "@/lib/utils"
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
import type { Client, updateClientDTO } from "@/_lib/Types/client.types"

const selectClass =
  "h-8 min-w-0 max-w-[220px] truncate rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"

type StatusFilter = "all" | "active" | "inactive"

function ClientFormDialog({
  open,
  onOpenChange,
  client,
  onSubmit,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  client: Client | null
  onSubmit: (dto: updateClientDTO) => Promise<void>
}) {
  const [companyName, setCompanyName] = useState("")
  const [contactName, setContactName] = useState("")
  const [email, setEmail] = useState("")
  const [phoneNumber, setPhoneNumber] = useState("")
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!open || !client) return

    setCompanyName(client.company_name)
    setContactName(client.contact_name)
    setEmail(client.email)
    setPhoneNumber(client.phone_number ?? "")
    setError(null)
  }, [open, client])

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!companyName.trim()) return setError("Company name is required.")
    if (!contactName.trim()) return setError("Contact name is required.")
    if (!email.trim()) return setError("Email is required.")

    setError(null)
    setPending(true)
    try {
      await onSubmit({
        company_name: companyName.trim(),
        contact_name: contactName.trim(),
        email: email.trim(),
        phone_number: phoneNumber.trim(),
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
          <DialogTitle>Edit client</DialogTitle>
          <DialogDescription>
            Update this client account's details.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="flex flex-col gap-3">
          <div className="grid gap-1.5">
            <Label htmlFor="client-company" className="text-[13px] font-medium">
              Company name
            </Label>
            <Input
              id="client-company"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              placeholder="Acme Ltd"
            />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="client-contact" className="text-[13px] font-medium">
              Contact name
            </Label>
            <Input
              id="client-contact"
              value={contactName}
              onChange={(e) => setContactName(e.target.value)}
              placeholder="Jane Doe"
            />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="client-email" className="text-[13px] font-medium">
              Email
            </Label>
            <Input
              id="client-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="jane@acme.com"
            />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="client-phone" className="text-[13px] font-medium">
              Phone number (optional)
            </Label>
            <Input
              id="client-phone"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              placeholder="+254 7xx xxx xxx"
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

function DeleteClientButton({
  companyName,
  onConfirm,
}: {
  companyName: string
  onConfirm: () => void
}) {
  const [open, setOpen] = useState(false)

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <button
            type="button"
            aria-label={`Delete ${companyName}`}
            title="Delete"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[rgba(var(--ink),.5)] transition-colors hover:bg-destructive/10 hover:text-destructive"
          />
        }
      >
        <Trash2 className="h-4 w-4" />
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Delete “{companyName}”?</DialogTitle>
          <DialogDescription>
            This permanently removes the client account. This can’t be undone.
          </DialogDescription>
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

function InviteClientDialog({
  open,
  onOpenChange,
  onInvite,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  onInvite: (email: string) => Promise<InviteClientResult>
}) {
  const [email, setEmail] = useState("")
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<InviteClientResult | null>(null)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!open) return

    setEmail("")
    setError(null)
    setResult(null)
    setCopied(false)
  }, [open])

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!email.trim()) return setError("Email is required.")

    setError(null)
    setPending(true)
    try {
      const inviteResult = await onInvite(email.trim())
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
          <DialogTitle>Invite client</DialogTitle>
          <DialogDescription>
            {result
              ? "Invite sent — share this link if email delivery doesn't land."
              : "Send an invite to set up their Client Portal account."}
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
              <Label htmlFor="invite-client-email" className="text-[13px] font-medium">
                Email
              </Label>
              <Input
                id="invite-client-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="jane@acme.com"
              />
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

export function PortalClients() {
  const { session } = useAuth()
  const {
    clients,
    loading,
    error,
    fetchClients,
    updateClient,
    activateClient,
    deactivateClient,
    deleteClient,
    inviteClient,
  } = usePortalClient()
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all")
  const [formOpen, setFormOpen] = useState(false)
  const [editingClient, setEditingClient] = useState<Client | null>(null)
  const [inviteOpen, setInviteOpen] = useState(false)

  const permissions =
    session?.type === "staff" ? session.profile.permissions : []
  const canManage = permissions.includes("client.manage")
  const canInvite = permissions.includes("client.invite")

  useEffect(() => {
    fetchClients(
      statusFilter === "all"
        ? undefined
        : { is_active: statusFilter === "active" }
    )
  }, [fetchClients, statusFilter])

  const sorted = useMemo(
    () =>
      [...clients].sort((a, b) => a.company_name.localeCompare(b.company_name)),
    [clients]
  )

  const openEdit = (client: Client) => {
    setEditingClient(client)
    setFormOpen(true)
  }

  const handleSubmit = async (dto: updateClientDTO) => {
    if (editingClient) await updateClient(editingClient.id, dto)
  }

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        eyebrow="Clients"
        title="Clients"
        description="Client accounts, invited by staff or created via self-signup — manage details, activation, and access here."
        action={
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
              className={selectClass}
            >
              <option value="all">All clients</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
            {canInvite && (
              <Button type="button" onClick={() => setInviteOpen(true)}>
                <UserPlus className="h-4 w-4" />
                Invite client
              </Button>
            )}
          </div>
        }
      />

      {error && <p className="text-xs text-destructive">{error}</p>}

      {loading ? (
        <p className="text-[15px] text-[rgba(var(--ink),.65)]">Loading…</p>
      ) : sorted.length === 0 ? (
        <p className="text-[15px] text-[rgba(var(--ink),.65)]">
          No clients yet.
        </p>
      ) : (
        <div className="flex flex-col gap-2">
          {sorted.map((client) => (
            <div
              key={client.id}
              className="flex flex-col gap-3 rounded-xl border border-[rgba(var(--ink),.12)] bg-[var(--fx-bg)] px-5 py-4 sm:flex-row sm:items-center sm:gap-4"
            >
              <div className="flex min-w-0 items-center gap-4 sm:flex-1">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[rgba(var(--ink),.06)] text-[rgba(var(--ink),.6)]">
                  <Building2 className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[14px] font-medium text-[var(--fx-text)]">
                    {client.company_name}
                  </p>
                  <p className="mt-0.5 truncate text-[12px] text-[rgba(var(--ink),.5)]">
                    {client.contact_name} · {client.email}
                    {client.phone_number ? ` · ${client.phone_number}` : ""}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-3 sm:flex-nowrap sm:gap-4">
                <span className="hidden w-[110px] shrink-0 text-right text-[12px] text-[rgba(var(--ink),.5)] sm:block">
                  Since {formatDate(client.created_at)}
                </span>
                <StatusBadge
                  label={client.is_active ? "Active" : "Inactive"}
                  tone={client.is_active ? "positive" : "negative"}
                />
                {canManage && (
                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      aria-label={
                        client.is_active
                          ? `Deactivate ${client.company_name}`
                          : `Activate ${client.company_name}`
                      }
                      title={client.is_active ? "Deactivate" : "Activate"}
                      onClick={() =>
                        client.is_active
                          ? deactivateClient(client.id)
                          : activateClient(client.id)
                      }
                      className="flex h-8 w-8 items-center justify-center rounded-full text-[rgba(var(--ink),.5)] transition-colors hover:bg-[rgba(var(--ink),.07)] hover:text-[var(--fx-text)]"
                    >
                      <Power className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      aria-label={`Edit ${client.company_name}`}
                      title="Edit"
                      onClick={() => openEdit(client)}
                      className="flex h-8 w-8 items-center justify-center rounded-full text-[rgba(var(--ink),.5)] transition-colors hover:bg-[rgba(var(--ink),.07)] hover:text-[var(--fx-text)]"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <DeleteClientButton
                      companyName={client.company_name}
                      onConfirm={() => deleteClient(client.id)}
                    />
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <ClientFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        client={editingClient}
        onSubmit={handleSubmit}
      />
      <InviteClientDialog
        open={inviteOpen}
        onOpenChange={setInviteOpen}
        onInvite={inviteClient}
      />
    </div>
  )
}
