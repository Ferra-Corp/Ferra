"use client"

import { useEffect, useMemo, useState, type FormEvent } from "react"
import { Pencil, Plus, Trash2, TrendingDown, TrendingUp } from "lucide-react"
import { usePortalBilling } from "@/_lib/Contexts/PortalBillingContext"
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
import { DateField, toDateOnly } from "./DateField"
import { StatusBadge } from "./StatusBadge"
import type {
  Billing,
  BillingRecurrence,
  BillingType,
} from "@/_lib/Types/billing.types"

const selectClass =
  "h-8 min-w-0 max-w-[220px] truncate rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"

type ProjectOption = { id: string; name: string }

function BillingFormDialog({
  open,
  onOpenChange,
  billing,
  projects,
  currencyCodes,
  onSubmit,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  billing: Billing | null
  projects: ProjectOption[]
  currencyCodes: string[]
  onSubmit: (dto: {
    type: BillingType
    recurrence: BillingRecurrence
    amount: string
    currency: string
    project_id: string
    entry_date: string
  }) => Promise<void>
}) {
  const [type, setType] = useState<BillingType>("revenue")
  const [recurrence, setRecurrence] = useState<BillingRecurrence>("one_off")
  const [amount, setAmount] = useState("")
  const [currency, setCurrency] = useState("")
  const [projectId, setProjectId] = useState("")
  const [entryDate, setEntryDate] = useState("")
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!open) return

    setType(billing?.type ?? "revenue")
    setRecurrence(billing?.recurrence ?? "one_off")
    setAmount(billing?.amount ?? "")
    setCurrency(billing?.currency ?? currencyCodes[0] ?? "")
    setProjectId(billing?.project_id ?? projects[0]?.id ?? "")
    setEntryDate(billing?.entry_date?.slice(0, 10) ?? toDateOnly(new Date()))
    setError(null)
  }, [open, billing, projects, currencyCodes])

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!projectId) return setError("A project is required.")
    if (!currency) return setError("A currency is required.")
    if (!amount || Number(amount) <= 0)
      return setError("Enter a valid positive amount.")

    setError(null)
    setPending(true)
    try {
      await onSubmit({
        type,
        recurrence,
        amount,
        currency,
        project_id: projectId,
        entry_date: entryDate,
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
          <DialogTitle>{billing ? "Edit entry" : "Add billing entry"}</DialogTitle>
          <DialogDescription>
            {billing
              ? "Update this ledger entry."
              : "Record revenue or an expenditure against a project."}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="flex flex-col gap-3">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="grid gap-1.5">
              <Label htmlFor="billing-type" className="text-[13px] font-medium">
                Type
              </Label>
              <select
                id="billing-type"
                value={type}
                onChange={(e) => setType(e.target.value as BillingType)}
                className={selectClass}
              >
                <option value="revenue">Revenue</option>
                <option value="expenditure">Expenditure</option>
              </select>
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="billing-recurrence" className="text-[13px] font-medium">
                Recurrence
              </Label>
              <select
                id="billing-recurrence"
                value={recurrence}
                onChange={(e) => setRecurrence(e.target.value as BillingRecurrence)}
                className={selectClass}
              >
                <option value="one_off">One-off</option>
                <option value="recurring">Recurring</option>
              </select>
            </div>
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="billing-project" className="text-[13px] font-medium">
              Project
            </Label>
            <select
              id="billing-project"
              value={projectId}
              onChange={(e) => setProjectId(e.target.value)}
              disabled={!!billing}
              className={selectClass}
            >
              {projects.length === 0 && <option value="">No projects yet</option>}
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="grid gap-1.5">
              <Label htmlFor="billing-amount" className="text-[13px] font-medium">
                Amount
              </Label>
              <Input
                id="billing-amount"
                type="number"
                step="any"
                min="0"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="1000"
              />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="billing-currency" className="text-[13px] font-medium">
                Currency
              </Label>
              <select
                id="billing-currency"
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                disabled={!!billing}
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
          <div className="grid gap-1.5">
            <Label className="text-[13px] font-medium">Entry date</Label>
            <DateField value={entryDate} onChange={setEntryDate} />
          </div>
          {error && <p className="text-xs text-destructive">{error}</p>}
          <DialogFooter className="mt-2">
            <DialogClose render={<Button type="button" variant="outline" />}>
              Cancel
            </DialogClose>
            <Button type="submit" disabled={pending}>
              {pending ? "Saving…" : billing ? "Save changes" : "Add entry"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function DeleteBillingButton({ onConfirm }: { onConfirm: () => void }) {
  const [open, setOpen] = useState(false)

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <button
            type="button"
            aria-label="Delete billing entry"
            title="Delete"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[rgba(var(--ink),.5)] transition-colors hover:bg-destructive/10 hover:text-destructive"
          />
        }
      >
        <Trash2 className="h-4 w-4" />
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Delete this entry?</DialogTitle>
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

export function PortalBilling() {
  const { session } = useAuth()
  const { billings, loading, error, fetchBillings, createBilling, updateBilling, deleteBilling } =
    usePortalBilling()
  const { currencies, fetchCurrencies } = usePortalCurrency()
  const [projects, setProjects] = useState<ProjectOption[]>([])
  const [formOpen, setFormOpen] = useState(false)
  const [editingBilling, setEditingBilling] = useState<Billing | null>(null)

  const permissions =
    session?.type === "staff" ? session.profile.permissions : []
  const canManage = permissions.includes("billing.manage")

  useEffect(() => {
    fetchBillings()
    fetchCurrencies()
  }, [fetchBillings, fetchCurrencies])

  useEffect(() => {
    fetch("/api/portal/projects")
      .then((r) => (r.ok ? r.json() : []))
      .then((list: ProjectOption[]) => setProjects(list))
      .catch(() => {})
  }, [])

  const projectNames = useMemo(
    () => Object.fromEntries(projects.map((p) => [p.id, p.name])),
    [projects]
  )

  const openCreate = () => {
    setEditingBilling(null)
    setFormOpen(true)
  }

  const openEdit = (billing: Billing) => {
    setEditingBilling(billing)
    setFormOpen(true)
  }

  const handleSubmit = async (dto: {
    type: BillingType
    recurrence: BillingRecurrence
    amount: string
    currency: string
    project_id: string
    entry_date: string
  }) => {
    if (editingBilling) {
      await updateBilling(editingBilling.id, {
        type: dto.type,
        recurrence: dto.recurrence,
        amount: dto.amount,
        entry_date: dto.entry_date,
      })
    } else {
      await createBilling(dto)
    }
  }

  const sorted = [...billings].sort(
    (a, b) => new Date(b.entry_date).getTime() - new Date(a.entry_date).getTime()
  )
  const currencyCodes = currencies.map((c) => c.code)

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        eyebrow="Finance"
        title="Billing"
        description="Internal revenue and expenditure ledger, tracked per project — not visible to clients."
        action={
          canManage &&
          projects.length > 0 &&
          currencyCodes.length > 0 && (
            <Button type="button" onClick={openCreate}>
              <Plus className="h-4 w-4" />
              Add entry
            </Button>
          )
        }
      />

      {error && <p className="text-xs text-destructive">{error}</p>}
      {canManage && projects.length === 0 && (
        <p className="text-[13px] text-[rgba(var(--ink),.55)]">
          No projects exist yet to bill against.
        </p>
      )}

      {loading ? (
        <p className="text-[15px] text-[rgba(var(--ink),.65)]">Loading…</p>
      ) : sorted.length === 0 ? (
        <p className="text-[15px] text-[rgba(var(--ink),.65)]">
          No billing entries yet.
        </p>
      ) : (
        <div className="flex flex-col gap-2">
          {sorted.map((billing) => (
            <div
              key={billing.id}
              className="flex flex-col gap-3 rounded-xl border border-[rgba(var(--ink),.12)] bg-[var(--fx-bg)] px-5 py-4 sm:flex-row sm:items-center sm:gap-4"
            >
              <div className="flex min-w-0 items-center gap-4 sm:flex-1">
                <span
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
                    billing.type === "revenue"
                      ? "bg-[#22c55e]/10 text-[#16a34a]"
                      : "bg-destructive/10 text-destructive"
                  }`}
                >
                  {billing.type === "revenue" ? (
                    <TrendingUp className="h-4 w-4" />
                  ) : (
                    <TrendingDown className="h-4 w-4" />
                  )}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[14px] font-medium text-[var(--fx-text)]">
                    {projectNames[billing.project_id] ?? "Unknown project"}
                  </p>
                  <p className="mt-0.5 text-[12px] text-[rgba(var(--ink),.5)]">
                    {formatDate(billing.entry_date)}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-3 sm:flex-nowrap sm:gap-4">
                <StatusBadge
                  label={billing.recurrence === "recurring" ? "Recurring" : "One-off"}
                  tone="neutral"
                />
                <span
                  className={`shrink-0 text-[14px] font-semibold ${
                    billing.type === "revenue" ? "text-[#16a34a]" : "text-destructive"
                  }`}
                >
                  {billing.type === "expenditure" ? "−" : "+"}
                  {formatCurrency(billing.amount, billing.currency)}
                </span>
                {canManage && (
                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      aria-label="Edit billing entry"
                      title="Edit"
                      onClick={() => openEdit(billing)}
                      className="flex h-8 w-8 items-center justify-center rounded-full text-[rgba(var(--ink),.5)] transition-colors hover:bg-[rgba(var(--ink),.07)] hover:text-[var(--fx-text)]"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <DeleteBillingButton onConfirm={() => deleteBilling(billing.id)} />
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <BillingFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        billing={editingBilling}
        projects={projects}
        currencyCodes={currencyCodes}
        onSubmit={handleSubmit}
      />
    </div>
  )
}
