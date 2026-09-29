"use client"

import { useEffect } from "react"
import { FileText, Printer } from "lucide-react"
import { useClientProposal } from "@/_lib/Contexts/ClientProposalContext"
import { formatCurrency, formatDate } from "@/lib/utils"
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

export function ClientProposalList() {
  const { proposals, loading, error, fetchProposals } = useClientProposal()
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
                className="flex flex-col gap-3 rounded-xl border border-[rgba(var(--ink),.12)] bg-[var(--fx-bg)] px-6 py-5 transition-colors hover:bg-[rgba(var(--ink),.03)] sm:flex-row sm:items-center sm:gap-4"
              >
                <div className="flex min-w-0 items-center gap-4 sm:flex-1">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--fx-tint)] text-[var(--fx-deep)]">
                    <FileText className="h-[18px] w-[18px]" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[15px] font-medium text-[var(--fx-text)]">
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
                  {proposal.document_url && (
                    <a
                      href={proposal.document_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Print proposal document"
                      title="Print proposal document"
                      className="rounded-sm p-2 text-[rgba(var(--ink),.55)] transition-colors hover:bg-[rgba(var(--ink),.07)] hover:text-[var(--fx-text)]"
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
