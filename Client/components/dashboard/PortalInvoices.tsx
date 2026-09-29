"use client"

import { useEffect, useMemo, useState, type FormEvent } from "react"
import {
  ExternalLink,
  FileText,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react"
import { usePortalInvoice } from "@/_lib/Contexts/PortalInvoiceContext"
import { usePortalPayment } from "@/_lib/Contexts/PortalPaymentContext"
import { usePortalCurrency } from "@/_lib/Contexts/PortalCurrencyContext"
import { useAuth } from "@/_lib/Contexts/AuthContext"
import { formatCurrency, formatDate } from "@/lib/utils"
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
import { DateField } from "./DateField"
import { StatusBadge } from "./StatusBadge"
import { STATUS_LABEL, STATUS_TONE } from "./ClientInvoiceList"
import type { Invoice, InvoiceStatus } from "@/_lib/Types/invoice.types"

const selectClass =
  "h-8 min-w-0 max-w-[220px] truncate rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
const textareaClass =
  "w-full min-w-0 resize-y rounded-lg border border-input bg-transparent px-2.5 py-1.5 text-[13px] leading-relaxed transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"

const STATUS_OPTIONS: InvoiceStatus[] = ["draft", "sent", "paid", "overdue", "void"]

type ClientOption = { id: string; company_name: string; contact_name: string }
type ProjectOption = { id: string; name: string }

function InvoiceFormDialog({
  open,
  onOpenChange,
  invoice,
  clients,
  projects,
  currencyCodes,
  amountLocked,
  onSubmit,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  invoice: Invoice | null
  clients: ClientOption[]
  projects: ProjectOption[]
  currencyCodes: string[]
  amountLocked: boolean
  onSubmit: (dto: {
    client_id: string
    project_id: string | null
    amount: string
    currency: string
    status: InvoiceStatus
    issued_date: string | null
    due_date: string | null
    description: string | null
    document_url: string | null
  }) => Promise<void>
}) {
  const [clientId, setClientId] = useState("")
  const [projectId, setProjectId] = useState("")
  const [amount, setAmount] = useState("")
  const [currency, setCurrency] = useState("")
  const [status, setStatus] = useState<InvoiceStatus>("draft")
  const [issuedDate, setIssuedDate] = useState("")
  const [dueDate, setDueDate] = useState("")
  const [description, setDescription] = useState("")
  const [documentUrl, setDocumentUrl] = useState("")
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!open) return

    setClientId(invoice?.client_id ?? clients[0]?.id ?? "")
    setProjectId(invoice?.project_id ?? "")
    setAmount(invoice?.amount ?? "")
    setCurrency(invoice?.currency ?? currencyCodes[0] ?? "")
    setStatus(invoice?.status ?? "draft")
    setIssuedDate(invoice?.issued_date?.slice(0, 10) ?? "")
    setDueDate(invoice?.due_date?.slice(0, 10) ?? "")
    setDescription(invoice?.description ?? "")
    setDocumentUrl(invoice?.document_url ?? "")
    setError(null)
  }, [open, invoice, clients, currencyCodes])

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!clientId) return setError("A client is required.")
    if (!currency) return setError("A currency is required.")
    if (!amount || Number(amount) <= 0)
      return setError("Enter a valid positive amount.")

    setError(null)
    setPending(true)
    try {
      await onSubmit({
        client_id: clientId,
        project_id: projectId || null,
        amount,
        currency,
        status,
        issued_date: issuedDate || null,
        due_date: dueDate || null,
        description: description.trim() || null,
        document_url: documentUrl.trim() || null,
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
          <DialogTitle>{invoice ? "Edit invoice" : "New invoice"}</DialogTitle>
          <DialogDescription>
            {invoice
              ? "Update this invoice's details."
              : "Create a new invoice for a client."}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="flex max-h-[70vh] flex-col gap-3 overflow-y-auto">
          <div className="grid gap-1.5">
            <Label htmlFor="invoice-client" className="text-[13px] font-medium">
              Client
            </Label>
            <select
              id="invoice-client"
              value={clientId}
              onChange={(e) => setClientId(e.target.value)}
              disabled={!!invoice}
              className={selectClass}
            >
              {clients.length === 0 && <option value="">No clients yet</option>}
              {clients.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.company_name} — {c.contact_name}
                </option>
              ))}
            </select>
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="invoice-project" className="text-[13px] font-medium">
              Project (optional)
            </Label>
            <select
              id="invoice-project"
              value={projectId}
              onChange={(e) => setProjectId(e.target.value)}
              className={selectClass}
            >
              <option value="">No project</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="grid gap-1.5">
              <Label htmlFor="invoice-amount" className="text-[13px] font-medium">
                Amount
              </Label>
              <Input
                id="invoice-amount"
                type="number"
                step="any"
                min="0"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="1000"
                disabled={amountLocked}
              />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="invoice-currency" className="text-[13px] font-medium">
                Currency
              </Label>
              <select
                id="invoice-currency"
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                disabled={amountLocked}
                className={selectClass}
              >
                {currencyCodes.map((code) => (
                  <option key={code} value={code}>
                    {code}
                  </option>
                ))}
              </select>
            </div>
          </div>
          {amountLocked && (
            <p className="text-[12px] text-[rgba(var(--ink),.55)]">
              A payment has already succeeded for this invoice — amount and
              currency are locked to keep the record accurate.
            </p>
          )}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="grid gap-1.5">
              <Label className="text-[13px] font-medium">Issued date</Label>
              <DateField value={issuedDate} onChange={setIssuedDate} />
            </div>
            <div className="grid gap-1.5">
              <Label className="text-[13px] font-medium">Due date</Label>
              <DateField value={dueDate} onChange={setDueDate} />
            </div>
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="invoice-status" className="text-[13px] font-medium">
              Status
            </Label>
            <select
              id="invoice-status"
              value={status}
              onChange={(e) => setStatus(e.target.value as InvoiceStatus)}
              className={selectClass}
            >
              {STATUS_OPTIONS.map((s) => (
                <option key={s} value={s}>
                  {STATUS_LABEL[s]}
                </option>
              ))}
            </select>
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="invoice-document" className="text-[13px] font-medium">
              Document URL (optional)
            </Label>
            <Input
              id="invoice-document"
              value={documentUrl}
              onChange={(e) => setDocumentUrl(e.target.value)}
              placeholder="https://…"
            />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="invoice-description" className="text-[13px] font-medium">
              Description
            </Label>
            <textarea
              id="invoice-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className={textareaClass}
            />
          </div>
          {invoice?.payment_url && (
            <div className="rounded-lg border border-[rgba(var(--ink),.12)] bg-[rgba(var(--ink),.03)] px-3 py-2">
              <p className="text-[11px] tracking-[.04em] text-[rgba(var(--ink),.5)] uppercase">
                Payment link
              </p>
              <p className="mt-1 text-[12px] text-[rgba(var(--ink),.6)]">
                Set automatically when a payment is initialized for this
                invoice — not editable here.
              </p>
              <a
                href={invoice.payment_url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-1 inline-flex items-center gap-1 text-[13px] font-semibold text-[var(--fx-accent)] hover:underline"
              >
                Open link <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          )}
          {error && <p className="text-xs text-destructive">{error}</p>}
          <DialogFooter className="mt-2">
            <DialogClose render={<Button type="button" variant="outline" />}>
              Cancel
            </DialogClose>
            <Button type="submit" disabled={pending}>
              {pending ? "Saving…" : invoice ? "Save changes" : "Create invoice"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function DeleteInvoiceButton({
  invoiceNumber,
  onConfirm,
}: {
  invoiceNumber: string
  onConfirm: () => void
}) {
  const [open, setOpen] = useState(false)

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <button
            type="button"
            aria-label={`Delete ${invoiceNumber}`}
            title="Delete"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[rgba(var(--ink),.5)] transition-colors hover:bg-destructive/10 hover:text-destructive"
          />
        }
      >
        <Trash2 className="h-4 w-4" />
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Delete “{invoiceNumber}”?</DialogTitle>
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

export function PortalInvoices() {
  const { session } = useAuth()
  const { invoices, loading, error, fetchInvoices, createInvoice, updateInvoice, deleteInvoice } =
    usePortalInvoice()
  const { currencies, fetchCurrencies } = usePortalCurrency()
  const { payments, fetchPayments } = usePortalPayment()
  const [clients, setClients] = useState<ClientOption[]>([])
  const [projects, setProjects] = useState<ProjectOption[]>([])
  const [formOpen, setFormOpen] = useState(false)
  const [editingInvoice, setEditingInvoice] = useState<Invoice | null>(null)

  const permissions =
    session?.type === "staff" ? session.profile.permissions : []
  const canManage = permissions.includes("invoice.manage")

  useEffect(() => {
    fetchInvoices()
    fetchCurrencies()
    fetchPayments()
  }, [fetchInvoices, fetchCurrencies, fetchPayments])

  // Amount/currency get locked in the edit form once real money has already
  // moved against an invoice — editing them afterward would silently desync
  // what the invoice claims from what was actually paid.
  const invoicesWithSuccessfulPayment = useMemo(
    () =>
      new Set(
        payments
          .filter((p) => p.status === "success" && p.invoice_id)
          .map((p) => p.invoice_id as string)
      ),
    [payments]
  )

  useEffect(() => {
    fetch("/api/portal/clients")
      .then((r) => (r.ok ? r.json() : []))
      .then((list: ClientOption[]) => setClients(list))
      .catch(() => {})
    fetch("/api/portal/projects")
      .then((r) => (r.ok ? r.json() : []))
      .then((list: ProjectOption[]) => setProjects(list))
      .catch(() => {})
  }, [])

  const clientNames = useMemo(
    () => Object.fromEntries(clients.map((c) => [c.id, c.company_name])),
    [clients]
  )

  const openCreate = () => {
    setEditingInvoice(null)
    setFormOpen(true)
  }

  const openEdit = (invoice: Invoice) => {
    setEditingInvoice(invoice)
    setFormOpen(true)
  }

  const handleSubmit = async (dto: {
    client_id: string
    project_id: string | null
    amount: string
    currency: string
    status: InvoiceStatus
    issued_date: string | null
    due_date: string | null
    description: string | null
    document_url: string | null
  }) => {
    if (editingInvoice) {
      const { client_id, ...rest } = dto
      await updateInvoice(editingInvoice.id, rest)
    } else {
      await createInvoice(dto)
    }
  }

  const sorted = [...invoices].sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  )
  const currencyCodes = currencies.map((c) => c.code)

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        eyebrow="Finance"
        title="Invoices"
        description="Bills sent to clients — track status, amounts, and payment links."
        action={
          canManage &&
          clients.length > 0 &&
          currencyCodes.length > 0 && (
            <Button type="button" onClick={openCreate}>
              <Plus className="h-4 w-4" />
              New invoice
            </Button>
          )
        }
      />

      {error && <p className="text-xs text-destructive">{error}</p>}
      {canManage && clients.length === 0 && (
        <p className="text-[13px] text-[rgba(var(--ink),.55)]">
          No clients exist yet to invoice.
        </p>
      )}

      {loading ? (
        <p className="text-[15px] text-[rgba(var(--ink),.65)]">Loading…</p>
      ) : sorted.length === 0 ? (
        <p className="text-[15px] text-[rgba(var(--ink),.65)]">
          No invoices yet.
        </p>
      ) : (
        <div className="flex flex-col gap-2">
          {sorted.map((invoice) => (
            <div
              key={invoice.id}
              className="flex flex-col gap-3 rounded-xl border border-[rgba(var(--ink),.12)] bg-[var(--fx-bg)] px-5 py-4 sm:flex-row sm:items-center sm:gap-4"
            >
              <div className="flex min-w-0 items-center gap-4 sm:flex-1">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--fx-tint)] text-[var(--fx-deep)]">
                  <FileText className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[14px] font-medium text-[var(--fx-text)]">
                    <span className="font-mono">{invoice.invoice_number}</span>
                    {" — "}
                    {clientNames[invoice.client_id] ?? "Unknown client"}
                  </p>
                  <p className="mt-0.5 text-[12px] text-[rgba(var(--ink),.5)]">
                    {invoice.due_date
                      ? `Due ${formatDate(invoice.due_date)}`
                      : "No due date"}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-3 sm:flex-nowrap sm:gap-4">
                <StatusBadge
                  label={STATUS_LABEL[invoice.status]}
                  tone={STATUS_TONE[invoice.status]}
                />
                <span className="shrink-0 text-[14px] font-semibold text-[var(--fx-text)]">
                  {formatCurrency(invoice.amount, invoice.currency)}
                </span>
                {invoice.document_url && (
                  <a
                    href={invoice.document_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Open invoice document"
                    title="Open invoice document"
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[rgba(var(--ink),.5)] transition-colors hover:bg-[rgba(var(--ink),.07)] hover:text-[var(--fx-text)]"
                  >
                    <ExternalLink className="h-4 w-4" />
                  </a>
                )}
                {canManage && (
                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      aria-label={`Edit ${invoice.invoice_number}`}
                      title="Edit"
                      onClick={() => openEdit(invoice)}
                      className="flex h-8 w-8 items-center justify-center rounded-full text-[rgba(var(--ink),.5)] transition-colors hover:bg-[rgba(var(--ink),.07)] hover:text-[var(--fx-text)]"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <DeleteInvoiceButton
                      invoiceNumber={invoice.invoice_number}
                      onConfirm={() => deleteInvoice(invoice.id)}
                    />
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <InvoiceFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        invoice={editingInvoice}
        clients={clients}
        projects={projects}
        currencyCodes={currencyCodes}
        amountLocked={
          !!editingInvoice && invoicesWithSuccessfulPayment.has(editingInvoice.id)
        }
        onSubmit={handleSubmit}
      />
    </div>
  )
}
