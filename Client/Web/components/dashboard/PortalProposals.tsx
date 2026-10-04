"use client"

import { useEffect, useMemo, useState, type FormEvent } from "react"
import { FileText, Pencil, Printer, Trash2 } from "lucide-react"
import { usePortalProposal } from "@/_lib/Contexts/PortalProposalContext"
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
  Proposal,
  ProposalStatus,
  createProposalDTO,
  updateProposalDTO,
} from "@/_lib/Types/proposal.types"

const selectClass =
  "h-8 min-w-0 max-w-[220px] truncate rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"

const textareaClass =
  "w-full min-w-0 resize-y rounded-lg border border-input bg-transparent px-2.5 py-1.5 text-[13px] leading-relaxed transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"

const jsonTextareaClass = `${textareaClass} font-mono`

const STATUS_OPTIONS: ProposalStatus[] = ["draft", "sent", "accepted", "rejected"]

const STATUS_LABEL: Record<ProposalStatus, string> = {
  draft: "Draft",
  sent: "Sent",
  accepted: "Accepted",
  rejected: "Rejected",
}
const STATUS_TONE: Record<ProposalStatus, BadgeTone> = {
  draft: "neutral",
  sent: "neutral",
  accepted: "positive",
  rejected: "negative",
}

type StatusFilter = "all" | ProposalStatus

function parseJsonField(raw: string): Record<string, unknown> | null {
  const trimmed = raw.trim()
  if (!trimmed) return null

  const parsed = JSON.parse(trimmed)
  if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed))
    throw new Error("Must be a JSON object, e.g. {\"key\": \"value\"}")

  return parsed as Record<string, unknown>
}

function ProposalFormDialog({
  open,
  onOpenChange,
  proposal,
  clients,
  projects,
  currencyCodes,
  onSubmit,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  proposal: Proposal | null
  clients: { id: string; company_name: string }[]
  projects: { id: string; name: string; client_id: string | null }[]
  currencyCodes: string[]
  onSubmit: (dto: createProposalDTO | updateProposalDTO) => Promise<void>
}) {
  const [clientId, setClientId] = useState("")
  const [projectId, setProjectId] = useState("")
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [value, setValue] = useState("")
  const [currency, setCurrency] = useState("")
  const [validUntil, setValidUntil] = useState("")
  const [status, setStatus] = useState<ProposalStatus>("draft")
  const [documentUrl, setDocumentUrl] = useState("")
  const [scopeOfWork, setScopeOfWork] = useState("")
  const [investment, setInvestment] = useState("")
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!open) return

    setClientId(proposal?.client_id ?? clients[0]?.id ?? "")
    setProjectId(proposal?.project_id ?? "")
    setTitle(proposal?.title ?? "")
    setDescription(proposal?.description ?? "")
    setValue(proposal?.value ?? "")
    setCurrency(proposal?.currency ?? "")
    setValidUntil(proposal?.valid_until?.slice(0, 10) ?? "")
    setStatus(proposal?.status ?? "draft")
    setDocumentUrl(proposal?.document_url ?? "")
    setScopeOfWork(
      proposal?.scope_of_work ? JSON.stringify(proposal.scope_of_work, null, 2) : ""
    )
    setInvestment(
      proposal?.investment ? JSON.stringify(proposal.investment, null, 2) : ""
    )
    setError(null)
  }, [open, proposal, clients])

  const clientProjects = projects.filter((p) => p.client_id === clientId)

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!title.trim()) return setError("Title is required.")
    if (!proposal && !clientId) return setError("A client is required.")

    let parsedScope: Record<string, unknown> | null,
      parsedInvestment: Record<string, unknown> | null

    try {
      parsedScope = parseJsonField(scopeOfWork)
    } catch (err) {
      return setError(
        `Scope of work: ${err instanceof Error ? err.message : "invalid JSON"}`
      )
    }
    try {
      parsedInvestment = parseJsonField(investment)
    } catch (err) {
      return setError(
        `Investment: ${err instanceof Error ? err.message : "invalid JSON"}`
      )
    }

    setError(null)
    setPending(true)
    try {
      const dto: createProposalDTO | updateProposalDTO = {
        ...(proposal ? {} : { client_id: clientId }),
        title: title.trim(),
        description: description.trim() || null,
        project_id: projectId || null,
        scope_of_work: parsedScope,
        investment: parsedInvestment,
        value: value.trim() || null,
        currency: currency || null,
        valid_until: validUntil || null,
        status,
        document_url: documentUrl.trim() || null,
      } as createProposalDTO | updateProposalDTO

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
          <DialogTitle>{proposal ? "Edit proposal" : "New proposal"}</DialogTitle>
          <DialogDescription>
            {proposal
              ? "Update this proposal's details."
              : "Put together a proposal for a client."}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="flex flex-col gap-3">
          <div className="grid gap-1.5">
            <Label htmlFor="proposal-title" className="text-[13px] font-medium">
              Title
            </Label>
            <Input
              id="proposal-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Website redesign — Phase 1"
            />
          </div>
          {!proposal && (
            <div className="grid gap-1.5">
              <Label htmlFor="proposal-client" className="text-[13px] font-medium">
                Client
              </Label>
              <select
                id="proposal-client"
                value={clientId}
                onChange={(e) => {
                  setClientId(e.target.value)
                  setProjectId("")
                }}
                className={selectClass}
              >
                {clients.length === 0 && <option value="">No clients yet</option>}
                {clients.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.company_name}
                  </option>
                ))}
              </select>
            </div>
          )}
          <div className="grid gap-1.5">
            <Label htmlFor="proposal-project" className="text-[13px] font-medium">
              Project (optional)
            </Label>
            <select
              id="proposal-project"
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
          <div className="grid gap-1.5">
            <Label htmlFor="proposal-description" className="text-[13px] font-medium">
              Description (optional)
            </Label>
            <textarea
              id="proposal-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              placeholder="What this proposal covers…"
              className={textareaClass}
            />
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="grid gap-1.5">
              <Label htmlFor="proposal-value" className="text-[13px] font-medium">
                Value (optional)
              </Label>
              <Input
                id="proposal-value"
                inputMode="decimal"
                value={value}
                onChange={(e) => setValue(e.target.value)}
                placeholder="250000.00"
              />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="proposal-currency" className="text-[13px] font-medium">
                Currency
              </Label>
              <select
                id="proposal-currency"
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
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="grid gap-1.5">
              <Label className="text-[13px] font-medium">Valid until (optional)</Label>
              <DateField value={validUntil} onChange={setValidUntil} />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="proposal-status" className="text-[13px] font-medium">
                Status
              </Label>
              <select
                id="proposal-status"
                value={status}
                onChange={(e) => setStatus(e.target.value as ProposalStatus)}
                className={selectClass}
              >
                {STATUS_OPTIONS.map((s) => (
                  <option key={s} value={s}>
                    {STATUS_LABEL[s]}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="proposal-document" className="text-[13px] font-medium">
              Document URL (optional)
            </Label>
            <Input
              id="proposal-document"
              value={documentUrl}
              onChange={(e) => setDocumentUrl(e.target.value)}
              placeholder="https://res.cloudinary.com/…"
            />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="proposal-scope" className="text-[13px] font-medium">
              Scope of work (optional, JSON)
            </Label>
            <textarea
              id="proposal-scope"
              value={scopeOfWork}
              onChange={(e) => setScopeOfWork(e.target.value)}
              rows={3}
              placeholder={'{\n  "phases": ["Discovery", "Build", "Launch"]\n}'}
              className={jsonTextareaClass}
            />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="proposal-investment" className="text-[13px] font-medium">
              Investment (optional, JSON)
            </Label>
            <textarea
              id="proposal-investment"
              value={investment}
              onChange={(e) => setInvestment(e.target.value)}
              rows={3}
              placeholder={'{\n  "line_items": [{ "label": "Design", "amount": 50000 }]\n}'}
              className={jsonTextareaClass}
            />
          </div>
          {error && <p className="text-xs text-destructive">{error}</p>}
          <DialogFooter className="mt-2">
            <DialogClose render={<Button type="button" variant="outline" />}>
              Cancel
            </DialogClose>
            <Button type="submit" disabled={pending}>
              {pending ? "Saving…" : proposal ? "Save changes" : "Create proposal"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function DeleteProposalButton({
  title,
  onConfirm,
}: {
  title: string
  onConfirm: () => void
}) {
  const [open, setOpen] = useState(false)

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <button
            type="button"
            aria-label={`Delete ${title}`}
            title="Delete"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[rgba(var(--ink),.5)] transition-colors hover:bg-destructive/10 hover:text-destructive"
          />
        }
      >
        <Trash2 className="h-4 w-4" />
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Delete “{title}”?</DialogTitle>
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

export function PortalProposals() {
  const { session } = useAuth()
  const {
    proposals,
    loading,
    error,
    fetchProposals,
    createProposal,
    updateProposal,
    deleteProposal,
  } = usePortalProposal()
  const { clients, fetchClients } = usePortalClient()
  const { projects, fetchProjects } = usePortalProject()
  const { currencies, fetchCurrencies } = usePortalCurrency()
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all")
  const [clientFilter, setClientFilter] = useState("all")
  const [formOpen, setFormOpen] = useState(false)
  const [editingProposal, setEditingProposal] = useState<Proposal | null>(null)

  const permissions =
    session?.type === "staff" ? session.profile.permissions : []
  const canManage = permissions.includes("proposal.manage")

  useEffect(() => {
    fetchProposals(
      statusFilter === "all" ? undefined : { status: statusFilter }
    )
  }, [fetchProposals, statusFilter])

  useEffect(() => {
    fetchClients()
    fetchProjects()
    fetchCurrencies()
  }, [fetchClients, fetchProjects, fetchCurrencies])

  const clientNames = useMemo(
    () => Object.fromEntries(clients.map((c) => [c.id, c.company_name])),
    [clients]
  )
  const projectNames = useMemo(
    () => Object.fromEntries(projects.map((p) => [p.id, p.name])),
    [projects]
  )
  const currencyCodes = useMemo(() => currencies.map((c) => c.code), [currencies])

  const filtered = useMemo(
    () =>
      clientFilter === "all"
        ? proposals
        : proposals.filter((p) => p.client_id === clientFilter),
    [proposals, clientFilter]
  )

  const openCreate = () => {
    setEditingProposal(null)
    setFormOpen(true)
  }

  const openEdit = (proposal: Proposal) => {
    setEditingProposal(proposal)
    setFormOpen(true)
  }

  const handleSubmit = async (dto: createProposalDTO | updateProposalDTO) => {
    if (editingProposal)
      await updateProposal(editingProposal.id, dto as updateProposalDTO)
    else await createProposal(dto as createProposalDTO)
  }

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        eyebrow="Clients"
        title="Proposals"
        description="Proposals put together for clients — track value, status, and where each one stands."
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
                New proposal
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
          No proposals yet.
        </p>
      ) : (
        <div className="flex flex-col gap-2">
          {filtered.map((proposal) => (
            <div
              key={proposal.id}
              className="flex flex-col gap-3 rounded-xl border border-[rgba(var(--ink),.12)] bg-[var(--fx-bg)] px-5 py-4 sm:flex-row sm:items-center sm:gap-4"
            >
              <div className="flex min-w-0 items-center gap-4 sm:flex-1">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[rgba(var(--ink),.06)] text-[rgba(var(--ink),.6)]">
                  <FileText className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[14px] font-medium text-[var(--fx-text)]">
                    {proposal.title}
                  </p>
                  <p className="mt-0.5 truncate text-[12px] text-[rgba(var(--ink),.5)]">
                    {proposal.proposal_number} ·{" "}
                    {clientNames[proposal.client_id] ?? "Unknown client"}
                    {proposal.project_id &&
                      ` · ${projectNames[proposal.project_id] ?? "Unknown project"}`}
                    {proposal.value &&
                      proposal.currency &&
                      ` · ${formatCurrency(proposal.value, proposal.currency)}`}
                    {proposal.valid_until &&
                      ` · Valid until ${formatDate(proposal.valid_until)}`}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-3 sm:flex-nowrap sm:gap-4">
                <StatusBadge
                  label={STATUS_LABEL[proposal.status]}
                  tone={STATUS_TONE[proposal.status]}
                />
                {proposal.document_url && (
                  <a
                    href={proposal.document_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Open proposal document"
                    title="Open document"
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[rgba(var(--ink),.5)] transition-colors hover:bg-[rgba(var(--ink),.07)] hover:text-[var(--fx-text)]"
                  >
                    <Printer className="h-4 w-4" />
                  </a>
                )}
                {canManage && (
                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      aria-label={`Edit ${proposal.title}`}
                      title="Edit"
                      onClick={() => openEdit(proposal)}
                      className="flex h-8 w-8 items-center justify-center rounded-full text-[rgba(var(--ink),.5)] transition-colors hover:bg-[rgba(var(--ink),.07)] hover:text-[var(--fx-text)]"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <DeleteProposalButton
                      title={proposal.title}
                      onConfirm={() => deleteProposal(proposal.id)}
                    />
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <ProposalFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        proposal={editingProposal}
        clients={clients}
        projects={projects}
        currencyCodes={currencyCodes}
        onSubmit={handleSubmit}
      />
    </div>
  )
}
