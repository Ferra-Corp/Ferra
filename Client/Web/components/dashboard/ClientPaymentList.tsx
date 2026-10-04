"use client"

import { useEffect, useMemo } from "react"
import Link from "next/link"
import { CreditCard, Receipt } from "lucide-react"
import { useClientInvoice } from "@/_lib/Contexts/ClientInvoiceContext"
import { useClientPayment } from "@/_lib/Contexts/ClientPaymentContext"
import { formatCurrency, formatDate } from "@/lib/utils"
import { PageHeader } from "./PageHeader"
import { Pagination } from "./Pagination"
import { usePagination } from "./usePagination"
import { StatusBadge, type BadgeTone } from "./StatusBadge"
import type { PaymentStatus } from "@/_lib/Types/payment.types"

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

export function ClientPaymentList() {
  const { payments, loading, error, fetchPayments } = useClientPayment()
  const { invoices, fetchInvoices } = useClientInvoice()
  const { page, setPage, pageCount, pageItems } = usePagination(payments)

  const invoiceNumberById = useMemo(
    () =>
      new Map(invoices.map((invoice) => [invoice.id, invoice.invoice_number])),
    [invoices]
  )

  useEffect(() => {
    fetchPayments()
    fetchInvoices()
  }, [fetchPayments, fetchInvoices])

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        eyebrow="Billing"
        title="Payments"
        description="A record of every payment made on your account, including its outcome and how it was paid."
      />

      {error && <p className="text-xs text-destructive">{error}</p>}

      {loading ? (
        <p className="text-[15px] text-[rgba(var(--ink),.65)]">Loading…</p>
      ) : payments.length === 0 ? (
        <p className="text-[15px] text-[rgba(var(--ink),.65)]">
          No payments found.
        </p>
      ) : (
        <>
          <div className="flex flex-col gap-4">
            {pageItems.map((payment) => (
              <div
                key={payment.id}
                className="flex flex-col gap-3 rounded-xl border border-[rgba(var(--ink),.12)] bg-[var(--fx-bg)] px-6 py-5 transition-colors hover:bg-[rgba(var(--ink),.03)] sm:flex-row sm:items-center sm:gap-4"
              >
                <div className="flex min-w-0 items-center gap-4 sm:flex-1">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--fx-tint)] text-[var(--fx-deep)]">
                    <CreditCard className="h-[18px] w-[18px]" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[15px] font-medium text-[var(--fx-text)]">
                      {payment.reference}
                    </p>
                    <p className="mt-1 text-[13px] text-[rgba(var(--ink),.6)]">
                      {formatCurrency(payment.amount, payment.currency)}
                      {payment.paid_at &&
                        ` · Paid ${formatDate(payment.paid_at)}`}
                      {payment.channel && ` · ${payment.channel}`}
                    </p>
                    <p className="mt-1 text-[13px] text-[rgba(var(--ink),.55)]">
                      {payment.invoice_id
                        ? `Invoice ${invoiceNumberById.get(payment.invoice_id) ?? payment.invoice_id}`
                        : "Not tied to an invoice"}
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge
                    label={STATUS_LABEL[payment.status]}
                    tone={STATUS_TONE[payment.status]}
                  />
                  {payment.status === "success" && (
                    <Link
                      href={`/client/payments/${payment.id}/receipt`}
                      aria-label="View receipt"
                      title="View receipt"
                      className="rounded-sm p-2 text-[rgba(var(--ink),.55)] transition-colors hover:bg-[rgba(var(--ink),.07)] hover:text-[var(--fx-text)]"
                    >
                      <Receipt className="h-4 w-4" />
                    </Link>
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
