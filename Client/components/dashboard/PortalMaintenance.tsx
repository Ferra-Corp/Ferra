"use client"

import { useEffect, useMemo, useState, type FormEvent } from "react"
import {
  ChevronDown,
  ChevronRight,
  ExternalLink,
  Pencil,
  Plus,
  Trash2,
  Wrench,
} from "lucide-react"
import { usePortalMaintenance } from "@/_lib/Contexts/PortalMaintenanceContext"
import { usePortalMaintenanceDocument } from "@/_lib/Contexts/PortalMaintenanceDocumentContext"
import { usePortalClient } from "@/_lib/Contexts/PortalClientContext"
import { usePortalProject } from "@/_lib/Contexts/PortalProjectContext"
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
import { StatusBadge, type BadgeTone } from "./StatusBadge"
import type {
  Maintenance,
  MaintenanceStatus,
  createMaintenanceDTO,
  updateMaintenanceDTO,
} from "@/_lib/Types/maintenance.types"
import type {
  MaintenanceDocument,
  createMaintenanceDocumentDTO,
  updateMaintenanceDocumentDTO,
} from "@/_lib/Types/maintenance-document.types"

const selectClass =
  "h-8 min-w-0 max-w-[220px] truncate rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"

const textareaClass =
  "w-full min-w-0 resize-y rounded-lg border border-input bg-transparent px-2.5 py-1.5 text-[13px] leading-relaxed transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"

const STATUS_OPTIONS: MaintenanceStatus[] = ["active", "completed"]

const STATUS_LABEL: Record<MaintenanceStatus, string> = {
  active: "Active",
  completed: "Completed",
}
const STATUS_TONE: Record<MaintenanceStatus, BadgeTone> = {
  active: "positive",
  completed: "neutral",
}

type StatusFilter = "all" | MaintenanceStatus

function MaintenanceFormDialog({
  open,
  onOpenChange,
  maintenance,
  clients,
  projects,
  onSubmit,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  maintenance: Maintenance | null
  clients: { id: string; company_name: string }[]
  projects: { id: string; name: string; client_id: string | null }[]
  onSubmit: (dto: createMaintenanceDTO | updateMaintenanceDTO) => Promise<void>
}) {
  const [clientId, setClientId] = useState("")
  const [projectId, setProjectId] = useState("")
  const [title, setTitle] = useState("")
  const [periodStart, setPeriodStart] = useState("")
  const [periodEnd, setPeriodEnd] = useState("")
  const [status, setStatus] = useState<MaintenanceStatus>("active")
  const [description, setDescription] = useState("")
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!open) return

    setClientId(maintenance?.client_id ?? clients[0]?.id ?? "")
    setProjectId(maintenance?.project_id ?? "")
    setTitle(maintenance?.title ?? "")
    setPeriodStart(maintenance?.period_start?.slice(0, 10) ?? "")
    setPeriodEnd(maintenance?.period_end?.slice(0, 10) ?? "")
    setStatus(maintenance?.status ?? "active")
    setDescription(maintenance?.description ?? "")
    setError(null)
  }, [open, maintenance, clients])

  const clientProjects = projects.filter((p) => p.client_id === clientId)

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!title.trim()) return setError("Title is required.")
    if (!maintenance && !clientId) return setError("A client is required.")
    if (!periodStart) return setError("A start date is required.")
    if (!periodEnd) return setError("An end date is required.")
    if (periodEnd < periodStart)
      return setError("End date can't be before the start date.")

    setError(null)
    setPending(true)
    try {
      const dto: createMaintenanceDTO | updateMaintenanceDTO = {
        ...(maintenance ? {} : { client_id: clientId }),
        title: title.trim(),
        project_id: projectId || null,
        period_start: periodStart,
        period_end: periodEnd,
        status,
        description: description.trim() || null,
      } as createMaintenanceDTO | updateMaintenanceDTO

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
          <DialogTitle>
            {maintenance ? "Edit maintenance period" : "New maintenance period"}
          </DialogTitle>
          <DialogDescription>
            {maintenance
              ? "Update this maintenance period's details."
              : "Set up an ongoing maintenance period for a client."}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="flex flex-col gap-3">
          <div className="grid gap-1.5">
            <Label
              htmlFor="maintenance-title"
              className="text-[13px] font-medium"
            >
              Title
            </Label>
            <Input
              id="maintenance-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Annual maintenance — 2026"
            />
          </div>
          {!maintenance && (
            <div className="grid gap-1.5">
              <Label
                htmlFor="maintenance-client"
                className="text-[13px] font-medium"
              >
                Client
              </Label>
              <select
                id="maintenance-client"
                value={clientId}
                onChange={(e) => {
                  setClientId(e.target.value)
                  setProjectId("")
                }}
                className={selectClass}
              >
                {clients.length === 0 && (
                  <option value="">No clients yet</option>
                )}
                {clients.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.company_name}
                  </option>
                ))}
              </select>
            </div>
          )}
          <div className="grid gap-1.5">
            <Label
              htmlFor="maintenance-project"
              className="text-[13px] font-medium"
            >
              Project (optional)
            </Label>
            <select
              id="maintenance-project"
              value={projectId}
              onChange={(e) => setProjectId(e.target.value)}
              className={selectClass}
            >
              <option value="">No linked project</option>
              {clientProjects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="grid gap-1.5">
              <Label className="text-[13px] font-medium">Start date</Label>
              <DateField value={periodStart} onChange={setPeriodStart} />
            </div>
            <div className="grid gap-1.5">
              <Label className="text-[13px] font-medium">End date</Label>
              <DateField value={periodEnd} onChange={setPeriodEnd} />
            </div>
          </div>
          <div className="grid gap-1.5">
            <Label
              htmlFor="maintenance-status"
              className="text-[13px] font-medium"
            >
              Status
            </Label>
            <select
              id="maintenance-status"
              value={status}
              onChange={(e) => setStatus(e.target.value as MaintenanceStatus)}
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
            <Label
              htmlFor="maintenance-description"
              className="text-[13px] font-medium"
            >
              Description (optional)
            </Label>
            <textarea
              id="maintenance-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              placeholder="What's covered during this period…"
              className={textareaClass}
            />
          </div>
          {error && <p className="text-xs text-destructive">{error}</p>}
          <DialogFooter className="mt-2">
            <DialogClose render={<Button type="button" variant="outline" />}>
              Cancel
            </DialogClose>
            <Button type="submit" disabled={pending}>
              {pending
                ? "Saving…"
                : maintenance
                  ? "Save changes"
                  : "Create period"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function DeleteButton({
  label,
  onConfirm,
}: {
  label: string
  onConfirm: () => void
}) {
  const [open, setOpen] = useState(false)

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <button
            type="button"
            aria-label={`Delete ${label}`}
            title="Delete"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[rgba(var(--ink),.5)] transition-colors hover:bg-destructive/10 hover:text-destructive"
          />
        }
      >
        <Trash2 className="h-4 w-4" />
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Delete “{label}”?</DialogTitle>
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

function DocumentFormDialog({
  open,
  onOpenChange,
  document,
  currencyCodes,
  onSubmit,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  document: MaintenanceDocument | null
  currencyCodes: string[]
  onSubmit: (
    dto: createMaintenanceDocumentDTO | updateMaintenanceDocumentDTO
  ) => Promise<void>
}) {
  const [title, setTitle] = useState("")
  const [category, setCategory] = useState("")
  const [documentUrl, setDocumentUrl] = useState("")
  const [amount, setAmount] = useState("")
  const [currency, setCurrency] = useState("")
  const [documentDate, setDocumentDate] = useState("")
  const [description, setDescription] = useState("")
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!open) return

    setTitle(document?.title ?? "")
    setCategory(document?.category ?? "")
    setDocumentUrl(document?.document_url ?? "")
    setAmount(document?.amount ?? "")
    setCurrency(document?.currency ?? "")
    setDocumentDate(document?.document_date?.slice(0, 10) ?? "")
    setDescription(document?.description ?? "")
    setError(null)
  }, [open, document])

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!title.trim()) return setError("Title is required.")
    if (!documentUrl.trim()) return setError("A document URL is required.")

    setError(null)
    setPending(true)
    try {
      await onSubmit({
        title: title.trim(),
        category: category.trim() || null,
        document_url: documentUrl.trim(),
        amount: amount.trim() || null,
        currency: currency || null,
        document_date: documentDate || null,
        description: description.trim() || null,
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
          <DialogTitle>
            {document ? "Edit document" : "New document"}
          </DialogTitle>
          <DialogDescription>
            {document
              ? "Update this document's details."
              : "Attach a receipt, report, or file to this maintenance period."}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="flex flex-col gap-3">
          <div className="grid gap-1.5">
            <Label htmlFor="document-title" className="text-[13px] font-medium">
              Title
            </Label>
            <Input
              id="document-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Q1 service report"
            />
          </div>
          <div className="grid gap-1.5">
            <Label
              htmlFor="document-category"
              className="text-[13px] font-medium"
            >
              Category (optional)
            </Label>
            <Input
              id="document-category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="Report, receipt, invoice…"
            />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="document-url" className="text-[13px] font-medium">
              Document URL
            </Label>
            <Input
              id="document-url"
              value={documentUrl}
              onChange={(e) => setDocumentUrl(e.target.value)}
              placeholder="https://res.cloudinary.com/…"
            />
            <p className="text-[11px] text-[rgba(var(--ink),.5)]">
              Must be an existing Cloudinary-hosted asset — the backend verifies
              it.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="grid gap-1.5">
              <Label
                htmlFor="document-amount"
                className="text-[13px] font-medium"
              >
                Amount (optional)
              </Label>
              <Input
                id="document-amount"
                inputMode="decimal"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="15000.00"
              />
            </div>
            <div className="grid gap-1.5">
              <Label
                htmlFor="document-currency"
                className="text-[13px] font-medium"
              >
                Currency
              </Label>
              <select
                id="document-currency"
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className={selectClass}
              >
                <option value="">—</option>
                {currencyCodes.map((code) => (
                  <option key={code} value={code}>
                    {code}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="grid gap-1.5">
            <Label className="text-[13px] font-medium">
              Document date (optional)
            </Label>
            <DateField value={documentDate} onChange={setDocumentDate} />
          </div>
          <div className="grid gap-1.5">
            <Label
              htmlFor="document-description"
              className="text-[13px] font-medium"
            >
              Description (optional)
            </Label>
            <textarea
              id="document-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
              className={textareaClass}
            />
          </div>
          {error && <p className="text-xs text-destructive">{error}</p>}
          <DialogFooter className="mt-2">
            <DialogClose render={<Button type="button" variant="outline" />}>
              Cancel
            </DialogClose>
            <Button type="submit" disabled={pending}>
              {pending ? "Saving…" : document ? "Save changes" : "Add document"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function MaintenanceDocumentsPanel({
  maintenanceId,
  documents,
  loading,
  canManage,
  currencyCodes,
  onCreate,
  onUpdate,
  onDelete,
}: {
  maintenanceId: string
  documents: MaintenanceDocument[]
  loading: boolean
  canManage: boolean
  currencyCodes: string[]
  onCreate: (dto: createMaintenanceDocumentDTO) => Promise<MaintenanceDocument>
  onUpdate: (
    id: string,
    dto: updateMaintenanceDocumentDTO
  ) => Promise<MaintenanceDocument>
  onDelete: (id: string) => void
}) {
  const [formOpen, setFormOpen] = useState(false)
  const [editingDocument, setEditingDocument] =
    useState<MaintenanceDocument | null>(null)

  const openCreate = () => {
    setEditingDocument(null)
    setFormOpen(true)
  }

  const openEdit = (document: MaintenanceDocument) => {
    setEditingDocument(document)
    setFormOpen(true)
  }

  const handleSubmit = async (
    dto: createMaintenanceDocumentDTO | updateMaintenanceDocumentDTO
  ) => {
    if (editingDocument) await onUpdate(editingDocument.id, dto)
    else
      await onCreate({
        ...dto,
        maintenance_id: maintenanceId,
      } as createMaintenanceDocumentDTO)
  }

  return (
    <div className="ml-4 flex flex-col gap-2 border-l border-[rgba(var(--ink),.12)] py-3 pl-4 sm:ml-13">
      <div className="flex items-center justify-between">
        <p className="text-[12px] font-medium text-[rgba(var(--ink),.6)]">
          Documents{documents.length > 0 ? ` (${documents.length})` : ""}
        </p>
        {canManage && (
          <Button type="button" variant="outline" onClick={openCreate}>
            <Plus className="h-3.5 w-3.5" />
            Add document
          </Button>
        )}
      </div>

      {loading ? (
        <p className="text-[13px] text-[rgba(var(--ink),.5)]">Loading…</p>
      ) : documents.length === 0 ? (
        <p className="text-[13px] text-[rgba(var(--ink),.5)]">
          No documents attached yet.
        </p>
      ) : (
        documents.map((doc) => (
          <div
            key={doc.id}
            className="flex items-center gap-3 rounded-lg border border-[rgba(var(--ink),.1)] bg-[rgba(var(--ink),.02)] px-4 py-2.5"
          >
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-medium text-(--fx-text)">
                {doc.title}
              </p>
              <p className="mt-0.5 truncate text-[11px] text-[rgba(var(--ink),.5)]">
                {doc.category ?? "Uncategorized"}
                {doc.amount &&
                  doc.currency &&
                  ` · ${formatCurrency(doc.amount, doc.currency)}`}
                {doc.document_date && ` · ${formatDate(doc.document_date)}`}
              </p>
            </div>
            <a
              href={doc.document_url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Open ${doc.title}`}
              title="Open document"
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[rgba(var(--ink),.5)] transition-colors hover:bg-[rgba(var(--ink),.07)] hover:text-(--fx-text)"
            >
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
            {canManage && (
              <div className="flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  aria-label={`Edit ${doc.title}`}
                  title="Edit"
                  onClick={() => openEdit(doc)}
                  className="flex h-7 w-7 items-center justify-center rounded-full text-[rgba(var(--ink),.5)] transition-colors hover:bg-[rgba(var(--ink),.07)] hover:text-(--fx-text)"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <DeleteButton
                  label={doc.title}
                  onConfirm={() => onDelete(doc.id)}
                />
              </div>
            )}
          </div>
        ))
      )}

      <DocumentFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        document={editingDocument}
        currencyCodes={currencyCodes}
        onSubmit={handleSubmit}
      />
    </div>
  )
}

export function PortalMaintenance() {
  const { session } = useAuth()
  const {
    maintenances,
    loading,
    error,
    fetchMaintenances,
    createMaintenance,
    updateMaintenance,
    deleteMaintenance,
  } = usePortalMaintenance()
  const {
    documents,
    loading: documentsLoading,
    fetchDocuments,
    createDocument,
    updateDocument,
    deleteDocument,
  } = usePortalMaintenanceDocument()
  const { clients, fetchClients } = usePortalClient()
  const { projects, fetchProjects } = usePortalProject()
  const { currencies, fetchCurrencies } = usePortalCurrency()
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all")
  const [clientFilter, setClientFilter] = useState("all")
  const [expanded, setExpanded] = useState<Set<string>>(new Set())
  const [formOpen, setFormOpen] = useState(false)
  const [editingMaintenance, setEditingMaintenance] =
    useState<Maintenance | null>(null)

  const permissions =
    session?.type === "staff" ? session.profile.permissions : []
  const canManage = permissions.includes("maintenance.manage")

  useEffect(() => {
    fetchMaintenances(
      statusFilter === "all" ? undefined : { status: statusFilter }
    )
  }, [fetchMaintenances, statusFilter])

  useEffect(() => {
    fetchClients()
    fetchProjects()
    fetchCurrencies()
    fetchDocuments()
  }, [fetchClients, fetchProjects, fetchCurrencies, fetchDocuments])

  const clientNames = useMemo(
    () => Object.fromEntries(clients.map((c) => [c.id, c.company_name])),
    [clients]
  )
  const projectNames = useMemo(
    () => Object.fromEntries(projects.map((p) => [p.id, p.name])),
    [projects]
  )
  const currencyCodes = useMemo(
    () => currencies.map((c) => c.code),
    [currencies]
  )

  const filtered = useMemo(
    () =>
      clientFilter === "all"
        ? maintenances
        : maintenances.filter((m) => m.client_id === clientFilter),
    [maintenances, clientFilter]
  )

  const documentsByMaintenance = useMemo(() => {
    const map = new Map<string, MaintenanceDocument[]>()
    for (const doc of documents) {
      const list = map.get(doc.maintenance_id)
      if (list) list.push(doc)
      else map.set(doc.maintenance_id, [doc])
    }
    return map
  }, [documents])

  const toggleExpanded = (id: string) => {
    setExpanded((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const openCreate = () => {
    setEditingMaintenance(null)
    setFormOpen(true)
  }

  const openEdit = (maintenance: Maintenance) => {
    setEditingMaintenance(maintenance)
    setFormOpen(true)
  }

  const handleSubmit = async (
    dto: createMaintenanceDTO | updateMaintenanceDTO
  ) => {
    if (editingMaintenance)
      await updateMaintenance(
        editingMaintenance.id,
        dto as updateMaintenanceDTO
      )
    else await createMaintenance(dto as createMaintenanceDTO)
  }

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        eyebrow="Clients"
        title="Maintenance"
        description="Ongoing maintenance periods for clients, and the documents attached to each one."
        action={
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={clientFilter}
              onChange={(e) => setClientFilter(e.target.value)}
              className={selectClass}
            >
              <option value="all">All clients</option>
              {clients.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.company_name}
                </option>
              ))}
            </select>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
              className={selectClass}
            >
              <option value="all">All statuses</option>
              {STATUS_OPTIONS.map((s) => (
                <option key={s} value={s}>
                  {STATUS_LABEL[s]}
                </option>
              ))}
            </select>
            {canManage && clients.length > 0 && (
              <Button type="button" onClick={openCreate}>
                <Plus className="h-4 w-4" />
                New period
              </Button>
            )}
          </div>
        }
      />

      {error && <p className="text-xs text-destructive">{error}</p>}

      {loading ? (
        <p className="text-[15px] text-[rgba(var(--ink),.65)]">Loading…</p>
      ) : filtered.length === 0 ? (
        <p className="text-[15px] text-[rgba(var(--ink),.65)]">
          No maintenance periods yet.
        </p>
      ) : (
        <div className="flex flex-col gap-2">
          {filtered.map((maintenance) => {
            const isOpen = expanded.has(maintenance.id)

            return (
              <div
                key={maintenance.id}
                className="rounded-xl border border-[rgba(var(--ink),.12)] bg-(--fx-bg)"
              >
                <div className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:gap-4">
                  <div className="flex min-w-0 items-center gap-4 sm:flex-1">
                    <button
                      type="button"
                      aria-label={isOpen ? "Collapse" : "Expand"}
                      onClick={() => toggleExpanded(maintenance.id)}
                      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[rgba(var(--ink),.5)] transition-colors hover:bg-[rgba(var(--ink),.07)]"
                    >
                      {isOpen ? (
                        <ChevronDown className="h-4 w-4" />
                      ) : (
                        <ChevronRight className="h-4 w-4" />
                      )}
                    </button>
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[rgba(var(--ink),.06)] text-[rgba(var(--ink),.6)]">
                      <Wrench className="h-4 w-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[14px] font-medium text-(--fx-text)">
                        {maintenance.title}
                      </p>
                      <p className="mt-0.5 truncate text-[12px] text-[rgba(var(--ink),.5)]">
                        {clientNames[maintenance.client_id] ?? "Unknown client"}
                        {maintenance.project_id &&
                          ` · ${projectNames[maintenance.project_id] ?? "Unknown project"}`}
                        {" · "}
                        {formatDate(maintenance.period_start)} –{" "}
                        {formatDate(maintenance.period_end)}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 sm:flex-nowrap sm:gap-4">
                    <StatusBadge
                      label={STATUS_LABEL[maintenance.status]}
                      tone={STATUS_TONE[maintenance.status]}
                    />
                    {canManage && (
                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          type="button"
                          aria-label={`Edit ${maintenance.title}`}
                          title="Edit"
                          onClick={() => openEdit(maintenance)}
                          className="flex h-8 w-8 items-center justify-center rounded-full text-[rgba(var(--ink),.5)] transition-colors hover:bg-[rgba(var(--ink),.07)] hover:text-(--fx-text)"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <DeleteButton
                          label={maintenance.title}
                          onConfirm={() => deleteMaintenance(maintenance.id)}
                        />
                      </div>
                    )}
                  </div>
                </div>

                {isOpen && (
                  <MaintenanceDocumentsPanel
                    maintenanceId={maintenance.id}
                    documents={documentsByMaintenance.get(maintenance.id) ?? []}
                    loading={documentsLoading}
                    canManage={canManage}
                    currencyCodes={currencyCodes}
                    onCreate={createDocument}
                    onUpdate={updateDocument}
                    onDelete={deleteDocument}
                  />
                )}
              </div>
            )
          })}
        </div>
      )}

      <MaintenanceFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        maintenance={editingMaintenance}
        clients={clients}
        projects={projects}
        onSubmit={handleSubmit}
      />
    </div>
  )
}
