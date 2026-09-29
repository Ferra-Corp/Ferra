"use client"

import { useEffect } from "react"
import { CheckCircle2, FileSpreadsheet, Printer } from "lucide-react"
import { useClientInvoice } from "@/_lib/Contexts/ClientInvoiceContext"
import { formatCurrency, formatDate } from "@/lib/utils"
import { PageHeader } from "./PageHeader"
import { Pagination } from "./Pagination"
import { usePagination } from "./usePagination"
import { StatusBadge, type BadgeTone } from "./StatusBadge"
import type { InvoiceStatus } from "@/_lib/Types/invoice.types"

export const STATUS_LABEL: Record<InvoiceStatus, string> = {
  draft: "Draft",
  sent: "Sent",
  paid: "Paid",
  overdue: "Overdue",
  void: "Void",
}

export const STATUS_TONE: Record<InvoiceStatus, BadgeTone> = {
  draft: "neutral",
  sent: "neutral",
  paid: "positive",
  overdue: "negative",
  void: "negative",
}

export function ClientInvoiceList() {
  const { invoices, loading, error, fetchInvoices } = useClientInvoice()
  const { page, setPage, pageCount, pageItems } = usePagination(invoices)

  useEffect(() => {
    fetchInvoices()
  }, [fetchInvoices])

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        eyebrow="Billing"
        title="Invoices"
        description="Everything billed to your account — pay what's outstanding and keep a record of what's already settled."
      />

      {error && <p className="text-xs text-destructive">{error}</p>}

      {loading ? (
        <p className="text-[15px] text-[rgba(var(--ink),.65)]">Loading…</p>
      ) : invoices.length === 0 ? (
        <p className="text-[15px] text-[rgba(var(--ink),.65)]">
          No invoices found.
        </p>
      ) : (
        <>
          <div className="flex flex-col gap-4">
            {pageItems.map((invoice) => {
              const canPay =
                (invoice.status === "sent" || invoice.status === "overdue") &&
                !!invoice.payment_url

              return (
                <div
                  key={invoice.id}
                  className="flex flex-col gap-3 rounded-xl border border-[rgba(var(--ink),.12)] bg-[var(--fx-bg)] px-6 py-5 transition-colors hover:bg-[rgba(var(--ink),.03)] sm:flex-row sm:items-center sm:gap-4"
                >
                  <div className="flex min-w-0 items-center gap-4 sm:flex-1">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--fx-tint)] text-[var(--fx-deep)]">
                      <FileSpreadsheet className="h-[18px] w-[18px]" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-[15px] font-medium text-[var(--fx-text)]">
                        {invoice.invoice_number}
                      </p>
                      <p className="mt-1 text-[13px] text-[rgba(var(--ink),.6)]">
                        {formatCurrency(invoice.amount, invoice.currency)}
                        {invoice.due_date &&
                          ` · Due ${formatDate(invoice.due_date)}`}
                      </p>
                      {invoice.description && (
                        <p className="mt-1 text-[13px] text-[rgba(var(--ink),.55)]">
                          {invoice.description}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge
                      label={STATUS_LABEL[invoice.status]}
                      tone={STATUS_TONE[invoice.status]}
                    />
                    {invoice.document_url && (
                      <a
                        href={invoice.document_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="Print invoice document"
                        title="Print invoice document"
                        className="rounded-sm p-2 text-[rgba(var(--ink),.55)] transition-colors hover:bg-[rgba(var(--ink),.07)] hover:text-[var(--fx-text)]"
                      >
                        <Printer className="h-4 w-4" />
                      </a>
                    )}
                    {canPay ? (
                      <a
                        href={invoice.payment_url!}
                        className="btn btn-primary btn-sm"
                      >
                        Pay now
                      </a>
                    ) : (
                      invoice.status === "paid" && (
                        <span
                          aria-label="Paid"
                          title="Paid"
                          className="flex h-8 w-8 items-center justify-center text-[#16a34a]"
                        >
                          <CheckCircle2 className="h-5 w-5" />
                        </span>
                      )
                    )}
                  </div>
                </div>
              )
            })}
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
