"use client"

import { useState, useEffect } from "react"
import { Check, FileText, Printer, X } from "lucide-react"
import { useClientProposal } from "@/_lib/Contexts/ClientProposalContext"
import { formatCurrency, formatDate } from "@/lib/utils"
import { Button } from "@/components/ui/button"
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
import { Pagination } from "./Pagination"
import { usePagination } from "./usePagination"
import { StatusBadge, type BadgeTone } from "./StatusBadge"
import type { ProposalStatus } from "@/_lib/Types/proposal.types"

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

function RespondButton({
  label,
  icon: Icon,
  variant,
  title,
  description,
  confirmLabel,
  onConfirm,
}: {
  label: string
  icon: typeof Check
  variant: "default" | "destructive"
  title: string
  description: string
  confirmLabel: string
  onConfirm: () => Promise<void>
}) {
  const [open, setOpen] = useState(false)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const confirm = async () => {
    setPending(true)
    setError(null)
    try {
      await onConfirm()
      setOpen(false)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save.")
    } finally {
      setPending(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button type="button" variant="outline" size="sm">
            <Icon className="h-4 w-4" />
            {label}
          </Button>
        }
      />
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        {error && <p className="text-xs text-destructive">{error}</p>}
        <DialogFooter>
          <DialogClose render={<Button type="button" variant="outline" />}>
            Cancel
          </DialogClose>
          <Button
            type="button"
            variant={variant}
            disabled={pending}
            onClick={confirm}
          >
            {pending ? "Saving…" : confirmLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export function ClientProposalList() {
  const { proposals, loading, error, fetchProposals, respondToProposal } =
    useClientProposal()
  const { page, setPage, pageCount, pageItems } = usePagination(proposals)

  useEffect(() => {
    fetchProposals()
  }, [fetchProposals])

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        eyebrow="Projects"
        title="Proposals"
        description="Proposals we've put together for you, and where each one stands."
      />

      {error && <p className="text-xs text-destructive">{error}</p>}

      {loading ? (
        <p className="text-[15px] text-[rgba(var(--ink),.65)]">Loading…</p>
      ) : proposals.length === 0 ? (
        <p className="text-[15px] text-[rgba(var(--ink),.65)]">
          No proposals found.
        </p>
      ) : (
        <>
          <div className="flex flex-col gap-4">
            {pageItems.map((proposal) => (
              <div
                key={proposal.id}
                className="flex flex-col gap-3 rounded-xl border border-[rgba(var(--ink),.12)] bg-(--fx-bg) px-6 py-5 transition-colors hover:bg-[rgba(var(--ink),.03)] sm:flex-row sm:items-center sm:gap-4"
              >
                <div className="flex min-w-0 items-center gap-4 sm:flex-1">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-(--fx-tint) text-(--fx-deep)">
                    <FileText className="h-4.5 w-4.5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[15px] font-medium text-(--fx-text)">
                      {proposal.title}
                    </p>
                    <p className="mt-1 text-[13px] text-[rgba(var(--ink),.6)]">
                      {proposal.proposal_number}
                      {proposal.value &&
                        proposal.currency &&
                        ` · ${formatCurrency(proposal.value, proposal.currency)}`}
                      {proposal.valid_until &&
                        ` · Valid until ${formatDate(proposal.valid_until)}`}
                    </p>
                    {proposal.description && (
                      <p className="mt-1 text-[13px] text-[rgba(var(--ink),.55)]">
                        {proposal.description}
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge
                    label={STATUS_LABEL[proposal.status]}
                    tone={STATUS_TONE[proposal.status]}
                  />
                  {proposal.status === "sent" && (
                    <>
                      <RespondButton
                        label="Approve"
                        icon={Check}
                        variant="default"
                        title="Approve this proposal?"
                        description="We'll be notified and can move ahead with next steps."
                        confirmLabel="Approve"
                        onConfirm={() =>
                          respondToProposal(proposal.id, "accepted").then(
                            () => {}
                          )
                        }
                      />
                      <RespondButton
                        label="Decline"
                        icon={X}
                        variant="destructive"
                        title="Decline this proposal?"
                        description="Let us know if anything changes — we can always put together another one."
                        confirmLabel="Decline"
                        onConfirm={() =>
                          respondToProposal(proposal.id, "rejected").then(
                            () => {}
                          )
                        }
                      />
                    </>
                  )}
                  {proposal.document_url && (
                    <a
                      href={proposal.document_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Print proposal document"
                      title="Print proposal document"
                      className="rounded-sm p-2 text-[rgba(var(--ink),.55)] transition-colors hover:bg-[rgba(var(--ink),.07)] hover:text-(--fx-text)"
                    >
                      <Printer className="h-4 w-4" />
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
          <Pagination
            page={page}
            pageCount={pageCount}
            onPageChange={setPage}
          />
        </>
      )}
    </div>
  )
}
