"use client"

import { useEffect, useMemo, useState, type FormEvent } from "react"
import { CreditCard, ExternalLink, Plus, RefreshCw } from "lucide-react"
import { usePortalPayment } from "@/_lib/Contexts/PortalPaymentContext"
import { useAuth } from "@/_lib/Contexts/AuthContext"
import { formatCurrency, formatDateTime } from "@/lib/utils"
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
} from "@/components/ui/dialog"
import { PageHeader } from "./PageHeader"
import { StatusBadge, type BadgeTone } from "./StatusBadge"
import type { Payment, PaymentStatus } from "@/_lib/Types/payment.types"
import type { Invoice } from "@/_lib/Types/invoice.types"

const selectClass =
  "h-8 min-w-0 max-w-[220px] truncate rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"

const STATUS_LABEL: Record<PaymentStatus, string> = {
  pending: "Pending",
  success: "Success",
  failed: "Failed",
  abandoned: "Abandoned",
}

const STATUS_TONE: Record<PaymentStatus, BadgeTone> = {
  pending: "neutral",
  success: "positive",
  failed: "negative",
  abandoned: "negative",
}

type ClientOption = { id: string; company_name: string; contact_name: string; email: string }

function InitializePaymentDialog({
  open,
  onOpenChange,
  invoices,
  clients,
  pendingInvoiceIds,
  onSubmit,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  invoices: Invoice[]
  clients: ClientOption[]
  pendingInvoiceIds: Set<string>
  onSubmit: (dto: {
    invoice_id?: string
    client_id?: string
    amount?: number
    currency?: string
    email?: string
  }) => Promise<{ email_sent: boolean }>
}) {
  const [mode, setMode] = useState<"invoice" | "adhoc">("invoice")
  const [invoiceId, setInvoiceId] = useState("")
  const [clientId, setClientId] = useState("")
  const [amount, setAmount] = useState("")
  const [currency, setCurrency] = useState("")
  const [email, setEmail] = useState("")
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<string | null>(null)

  const payableInvoices = useMemo(
    () => invoices.filter((i) => i.status !== "paid" && i.status !== "void"),
    [invoices]
  )

  useEffect(() => {
    if (!open) return

    setMode("invoice")
    setInvoiceId(payableInvoices[0]?.id ?? "")
    setClientId(clients[0]?.id ?? "")
    setAmount("")
    setCurrency("")
    setEmail("")
    setError(null)
    setResult(null)
    // Only reset when the dialog opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  const selectedInvoice = payableInvoices.find((i) => i.id === invoiceId)

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    if (mode === "invoice" && !invoiceId)
      return setError("Select an invoice.")
    if (mode === "adhoc") {
      if (!clientId) return setError("Select a client.")
      if (!amount || Number(amount) <= 0)
        return setError("Enter a valid positive amount.")
      if (!currency) return setError("Enter a currency code.")
    }

    setError(null)
    setPending(true)
    try {
      const outcome = await onSubmit(
        mode === "invoice"
          ? { invoice_id: invoiceId, email: email.trim() || undefined }
          : {
              client_id: clientId,
              amount: Number(amount),
              currency: currency.toUpperCase(),
              email: email.trim() || undefined,
            }
      )
      setResult(
        outcome.email_sent
          ? "Payment link generated and emailed to the client."
          : "Payment link generated — email could not be sent, share the link manually."
      )
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not initialize payment.")
    } finally {
      setPending(false)
    }
  }

  if (result) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Payment initialized</DialogTitle>
            <DialogDescription>{result}</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button type="button" onClick={() => onOpenChange(false)}>
              Done
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    )
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Initialize a payment</DialogTitle>
          <DialogDescription>
            Creates a live Paystack checkout link and emails it to the client.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="flex flex-col gap-3">
          <div className="flex gap-1 rounded-lg border border-[rgba(var(--ink),.12)] p-0.5">
            <button
              type="button"
              onClick={() => setMode("invoice")}
              className={`flex-1 rounded-md px-2.5 py-1.5 text-[12px] font-semibold transition-colors ${
                mode === "invoice"
                  ? "bg-[var(--fx-accent)] text-white"
                  : "text-[rgba(var(--ink),.6)]"
              }`}
            >
              For an invoice
            </button>
            <button
              type="button"
              onClick={() => setMode("adhoc")}
              className={`flex-1 rounded-md px-2.5 py-1.5 text-[12px] font-semibold transition-colors ${
                mode === "adhoc"
                  ? "bg-[var(--fx-accent)] text-white"
                  : "text-[rgba(var(--ink),.6)]"
              }`}
            >
              Ad-hoc
            </button>
          </div>

          {mode === "invoice" ? (
            <>
              <div className="grid gap-1.5">
                <Label htmlFor="pay-invoice" className="text-[13px] font-medium">
                  Invoice
                </Label>
                <select
                  id="pay-invoice"
                  value={invoiceId}
                  onChange={(e) => setInvoiceId(e.target.value)}
                  className={selectClass}
                >
                  {payableInvoices.length === 0 && (
                    <option value="">No payable invoices</option>
                  )}
                  {payableInvoices.map((i) => (
                    <option key={i.id} value={i.id}>
                      {i.invoice_number} — {formatCurrency(i.amount, i.currency)}
                      {pendingInvoiceIds.has(i.id) ? " (payment pending)" : ""}
                    </option>
                  ))}
                </select>
                {selectedInvoice && pendingInvoiceIds.has(selectedInvoice.id) && (
                  <p className="text-[12px] text-[rgba(var(--ink),.55)]">
                    This invoice already has a pending payment — initializing
                    another will create a second, separate checkout link.
                  </p>
                )}
              </div>
            </>
          ) : (
            <>
              <div className="grid gap-1.5">
                <Label htmlFor="pay-client" className="text-[13px] font-medium">
                  Client
                </Label>
                <select
                  id="pay-client"
                  value={clientId}
                  onChange={(e) => setClientId(e.target.value)}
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
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="grid gap-1.5">
                  <Label htmlFor="pay-amount" className="text-[13px] font-medium">
                    Amount
                  </Label>
                  <Input
                    id="pay-amount"
                    type="number"
                    step="any"
                    min="0"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="1000"
                  />
                </div>
                <div className="grid gap-1.5">
                  <Label htmlFor="pay-currency" className="text-[13px] font-medium">
                    Currency
                  </Label>
                  <Input
                    id="pay-currency"
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value.toUpperCase())}
                    placeholder="KES"
                    maxLength={3}
                    className="uppercase"
                  />
                </div>
              </div>
            </>
          )}

          <div className="grid gap-1.5">
            <Label htmlFor="pay-email" className="text-[13px] font-medium">
              Email override (optional)
            </Label>
            <Input
              id="pay-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Defaults to the client's own email"
            />
          </div>

          {error && <p className="text-xs text-destructive">{error}</p>}
          <DialogFooter className="mt-2">
            <DialogClose render={<Button type="button" variant="outline" />}>
              Cancel
            </DialogClose>
            <Button type="submit" disabled={pending}>
              {pending ? "Initializing…" : "Initialize payment"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export function PortalPayments() {
  const { session } = useAuth()
  const { payments, loading, error, fetchPayments, initializePayment, verifyPayment } =
    usePortalPayment()
  const [invoices, setInvoices] = useState<Invoice[]>([])
  const [clients, setClients] = useState<ClientOption[]>([])
  const [formOpen, setFormOpen] = useState(false)
  const [verifyingId, setVerifyingId] = useState<string | null>(null)

  const permissions =
    session?.type === "staff" ? session.profile.permissions : []
  const canManage = permissions.includes("payment.manage")

  useEffect(() => {
    fetchPayments()
  }, [fetchPayments])

  useEffect(() => {
    fetch("/api/portal/invoices")
      .then((r) => (r.ok ? r.json() : []))
      .then((list: Invoice[]) => setInvoices(list))
      .catch(() => {})
    fetch("/api/portal/clients")
      .then((r) => (r.ok ? r.json() : []))
      .then((list: ClientOption[]) => setClients(list))
      .catch(() => {})
  }, [])

  const clientNames = useMemo(
    () => Object.fromEntries(clients.map((c) => [c.id, c.company_name])),
    [clients]
  )
  const invoiceNumbers = useMemo(
    () => Object.fromEntries(invoices.map((i) => [i.id, i.invoice_number])),
    [invoices]
  )
  const pendingInvoiceIds = useMemo(
    () =>
      new Set(
        payments
          .filter((p) => p.status === "pending" && p.invoice_id)
          .map((p) => p.invoice_id as string)
      ),
    [payments]
  )

  const handleVerify = async (reference: string, id: string) => {
    setVerifyingId(id)
    try {
      await verifyPayment(reference)
    } catch {
      // Surfaced via the payment's own status staying pending — no need
      // for a separate error UI for a manual recheck.
    } finally {
      setVerifyingId(null)
    }
  }

  const sorted = [...payments].sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  )

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        eyebrow="Finance"
        title="Payments"
        description="Paystack transaction records — initialize a payment against an invoice or ad-hoc."
        action={
          canManage && (
            <Button type="button" onClick={() => setFormOpen(true)}>
              <Plus className="h-4 w-4" />
              New payment
            </Button>
          )
        }
      />

      {error && <p className="text-xs text-destructive">{error}</p>}

      {loading ? (
        <p className="text-[15px] text-[rgba(var(--ink),.65)]">Loading…</p>
      ) : sorted.length === 0 ? (
        <p className="text-[15px] text-[rgba(var(--ink),.65)]">
          No payments yet.
        </p>
      ) : (
        <div className="flex flex-col gap-2">
          {sorted.map((payment) => (
            <div
              key={payment.id}
              className="flex flex-col gap-3 rounded-xl border border-[rgba(var(--ink),.12)] bg-[var(--fx-bg)] px-5 py-4 sm:flex-row sm:items-center sm:gap-4"
            >
              <div className="flex min-w-0 items-center gap-4 sm:flex-1">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--fx-tint)] text-[var(--fx-deep)]">
                  <CreditCard className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[14px] font-medium text-[var(--fx-text)]">
                    {clientNames[payment.client_id] ?? "Unknown client"}
                    {payment.invoice_id && (
                      <span className="font-normal text-[rgba(var(--ink),.55)]">
                        {" "}
                        — {invoiceNumbers[payment.invoice_id] ?? "invoice"}
                      </span>
                    )}
                  </p>
                  <p className="mt-0.5 font-mono text-[12px] text-[rgba(var(--ink),.5)]">
                    {payment.reference}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-3 sm:flex-nowrap sm:gap-4">
                <StatusBadge
                  label={STATUS_LABEL[payment.status]}
                  tone={STATUS_TONE[payment.status]}
                />
                <span className="shrink-0 text-[14px] font-semibold text-[var(--fx-text)]">
                  {formatCurrency(payment.amount, payment.currency)}
                </span>
                <span className="shrink-0 text-right text-[12px] text-[rgba(var(--ink),.5)] sm:w-[150px]">
                  {payment.paid_at
                    ? formatDateTime(payment.paid_at)
                    : formatDateTime(payment.created_at)}
                </span>
                <div className="flex shrink-0 items-center gap-1">
                  {payment.authorization_url && payment.status === "pending" && (
                    <a
                      href={payment.authorization_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Open checkout link"
                      title="Open checkout link"
                      className="flex h-8 w-8 items-center justify-center rounded-full text-[rgba(var(--ink),.5)] transition-colors hover:bg-[rgba(var(--ink),.07)] hover:text-[var(--fx-text)]"
                    >
                      <ExternalLink className="h-4 w-4" />
                    </a>
                  )}
                  {payment.status === "pending" && (
                    <button
                      type="button"
                      aria-label="Re-check status with Paystack"
                      title="Re-check status with Paystack"
                      disabled={verifyingId === payment.id}
                      onClick={() => handleVerify(payment.reference, payment.id)}
                      className="flex h-8 w-8 items-center justify-center rounded-full text-[rgba(var(--ink),.5)] transition-colors hover:bg-[rgba(var(--ink),.07)] hover:text-[var(--fx-text)] disabled:opacity-50"
                    >
                      <RefreshCw
                        className={`h-4 w-4 ${verifyingId === payment.id ? "animate-spin" : ""}`}
                      />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <InitializePaymentDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        invoices={invoices}
        clients={clients}
        pendingInvoiceIds={pendingInvoiceIds}
        onSubmit={initializePayment}
      />
    </div>
  )
}
