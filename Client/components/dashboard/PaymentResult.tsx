"use client"

import { useEffect, useState } from "react"
import { useSearchParams } from "next/navigation"
import Link from "next/link"
import { useClientPayment } from "@/_lib/Contexts/ClientPaymentContext"
import { formatCurrency } from "@/lib/utils"
import type { Payment } from "@/_lib/Types/payment.types"

const STATUS_MESSAGE: Record<Payment["status"], (payment: Payment) => string> =
  {
    success: (payment) =>
      `Payment of ${formatCurrency(payment.amount, payment.currency)} was successful.`,
    pending: () => "Your payment is still processing. Check back shortly.",
    failed: () => "This payment failed. You can try again from your invoices.",
    abandoned: () => "This payment was not completed.",
  }

export function PaymentResult() {
  const reference = useSearchParams().get("reference")
  const { verifyPayment } = useClientPayment()
  const [payment, setPayment] = useState<Payment | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!reference) {
      setError("Missing payment reference.")
      setLoading(false)
      return
    }

    verifyPayment(reference)
      .then(setPayment)
      .catch((err) =>
        setError(
          err instanceof Error ? err.message : "Could not verify payment."
        )
      )
      .finally(() => setLoading(false))
    // Only once, on mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reference])

  return (
    <div className="flex flex-col gap-6">
      <div>
        <span className="eyebrow">Billing</span>
        <h1 className="text-2xl font-semibold text-[var(--fx-text)]">
          Payment result
        </h1>
      </div>

      <div className="rounded-xl border border-[rgba(var(--ink),.12)] bg-[var(--fx-bg)] p-6">
        {loading ? (
          <p className="text-[15px] text-[rgba(var(--ink),.65)]">
            Confirming your payment…
          </p>
        ) : error ? (
          <p className="text-[15px] text-destructive">{error}</p>
        ) : payment ? (
          <div className="flex flex-col gap-2">
            <p className="text-[15px] text-[var(--fx-text)]">
              {STATUS_MESSAGE[payment.status](payment)}
            </p>
            <p className="text-[13px] text-[rgba(var(--ink),.6)]">
              Reference: {payment.reference}
            </p>
          </div>
        ) : null}
        <div className="mt-5 flex gap-3">
          <Link href="/client/invoices" className="btn btn-primary btn-sm">
            Back to invoices
          </Link>
          <Link href="/client/payments" className="btn btn-ghost btn-sm">
            View payments
          </Link>
        </div>
      </div>
    </div>
  )
}
