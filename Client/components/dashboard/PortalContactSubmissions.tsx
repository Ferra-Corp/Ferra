"use client"

import { useEffect, useMemo, useState } from "react"
import { ChevronDown, ChevronUp, Mail } from "lucide-react"
import { usePortalContact } from "@/_lib/Contexts/PortalContactContext"
import { formatDateTime } from "@/lib/utils"
import { PageHeader } from "./PageHeader"
import { Pagination } from "./Pagination"
import { usePagination } from "./usePagination"
import { RequirePermission } from "./RequirePermission"

export function PortalContactSubmissions() {
  const { submissions, loading, error, fetchSubmissions } = usePortalContact()
  const [expanded, setExpanded] = useState<string | null>(null)

  useEffect(() => {
    fetchSubmissions()
  }, [fetchSubmissions])

  const sorted = useMemo(
    () =>
      [...submissions].sort(
        (a, b) =>
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      ),
    [submissions]
  )

  const { page, setPage, pageCount, pageItems } = usePagination(sorted, 15)

  return (
    <RequirePermission anyOf={["contact.view"]}>
    <div className="flex flex-col gap-8">
      <PageHeader
        eyebrow="Marketing"
        title="Contact Submissions"
        description="Messages sent through the public contact form, most recent first."
      />

      {error && <p className="text-xs text-destructive">{error}</p>}

      {loading ? (
        <p className="text-[15px] text-[rgba(var(--ink),.65)]">Loading…</p>
      ) : sorted.length === 0 ? (
        <p className="text-[15px] text-[rgba(var(--ink),.65)]">
          No submissions yet.
        </p>
      ) : (
        <>
          <div className="flex flex-col gap-2">
            {pageItems.map((submission) => {
              const isExpanded = expanded === submission.id

              return (
                <div
                  key={submission.id}
                  className="rounded-xl border border-[rgba(var(--ink),.12)] bg-[var(--fx-bg)] px-5 py-4"
                >
                  <button
                    type="button"
                    onClick={() =>
                      setExpanded(isExpanded ? null : submission.id)
                    }
                    className="flex w-full flex-col gap-3 text-left sm:flex-row sm:items-center sm:gap-4"
                  >
                    <div className="flex min-w-0 items-center gap-4 sm:flex-1">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--fx-tint)] text-[var(--fx-deep)]">
                        <Mail className="h-4 w-4" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[14px] font-medium text-[var(--fx-text)]">
                          {submission.name}{" "}
                          <span className="font-normal text-[rgba(var(--ink),.55)]">
                            — {submission.email}
                          </span>
                        </p>
                        <p className="mt-0.5 truncate text-[13px] text-[rgba(var(--ink),.6)]">
                          {submission.subject || "No subject"}
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-3 sm:flex-nowrap sm:gap-4">
                      <span className="shrink-0 text-right text-[12px] text-[rgba(var(--ink),.5)] sm:w-[150px]">
                        {formatDateTime(submission.created_at)}
                      </span>
                      {isExpanded ? (
                        <ChevronUp className="h-4 w-4 shrink-0 text-[rgba(var(--ink),.4)]" />
                      ) : (
                        <ChevronDown className="h-4 w-4 shrink-0 text-[rgba(var(--ink),.4)]" />
                      )}
                    </div>
                  </button>

                  {isExpanded && (
                    <div className="mt-4 flex flex-col gap-3 border-t border-[rgba(var(--ink),.1)] pt-4">
                      <p className="text-[13px] whitespace-pre-wrap text-[rgba(var(--ink),.75)]">
                        {submission.message}
                      </p>
                      <a
                        href={`mailto:${submission.email}?subject=${encodeURIComponent(
                          submission.subject
                            ? `Re: ${submission.subject}`
                            : "Re: your message to Ferra"
                        )}`}
                        className="self-start text-[13px] font-semibold text-[var(--fx-accent)] hover:underline"
                      >
                        Reply by email →
                      </a>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
          <Pagination page={page} pageCount={pageCount} onPageChange={setPage} />
        </>
      )}
    </div>
    </RequirePermission>
  )
}
