"use client"

import { useEffect, useState } from "react"
import Image from "next/image"
import { Printer } from "lucide-react"
import { useClientPayment } from "@/_lib/Contexts/ClientPaymentContext"
import { formatCurrency, formatDate } from "@/lib/utils"
import Logo from "@/public/Logo.png"
import type { Payment } from "@/_lib/Types/payment.types"

export function PaymentReceipt({ id }: { id: string }) {
  const { fetchPayment } = useClientPayment()
  const [payment, setPayment] = useState<Payment | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchPayment(id)
      .then(setPayment)
      .catch((err) =>
        setError(err instanceof Error ? err.message : "Could not load receipt.")
      )
      .finally(() => setLoading(false))
    // Only once, on mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])

  if (loading)
    return <p className="text-[15px] text-[rgba(var(--ink),.65)]">Loading…</p>

  if (error || !payment)
    return (
      <p className="text-[15px] text-destructive">
        {error ?? "Receipt not found."}
      </p>
    )

  if (payment.status !== "success")
    return (
      <p className="text-[15px] text-[rgba(var(--ink),.65)]">
        A receipt is only available for successful payments. This one is
        currently {payment.status}.
      </p>
    )

  return (
    <div className="mx-auto flex max-w-lg flex-col gap-4">
      <button
        type="button"
        onClick={() => window.print()}
        className="btn btn-primary btn-sm w-fit print:hidden"
      >
        <Printer className="mr-2 h-4 w-4" />
        Print / Save as PDF
      </button>

      <div className="rounded-xl border border-[rgba(var(--ink),.15)] bg-[var(--fx-bg)] p-8 print:rounded-none print:border-0 print:bg-white print:p-0">
        <div className="flex items-center gap-2.5 border-b border-[rgba(var(--ink),.12)] pb-6">
          <Image
            src={Logo}
            alt="Ferra logo"
            width={30}
            height={30}
            className="h-[30px] w-auto"
          />
          <span className="wordmark">Ferra</span>
        </div>

        <div className="mt-6">
          <span className="eyebrow">Receipt</span>
          <h1 className="text-2xl font-semibold text-[var(--fx-text)]">
            {formatCurrency(payment.amount, payment.currency)}
          </h1>
          <p className="mt-1 text-[13px] text-[rgba(var(--ink),.6)]">
            Paid {payment.paid_at ? formatDate(payment.paid_at) : "—"}
          </p>
        </div>

        <dl className="mt-8 grid grid-cols-2 gap-y-4 border-t border-[rgba(var(--ink),.12)] pt-6">
          <div>
            <dt className="text-[12px] tracking-[.06em] text-[rgba(var(--ink),.5)] uppercase">
              Reference
            </dt>
            <dd className="mt-1 text-[14px] text-[var(--fx-text)]">
              {payment.reference}
            </dd>
          </div>
          <div>
            <dt className="text-[12px] tracking-[.06em] text-[rgba(var(--ink),.5)] uppercase">
              Channel
            </dt>
            <dd className="mt-1 text-[14px] text-[var(--fx-text)] capitalize">
              {payment.channel ?? "—"}
            </dd>
          </div>
          <div>
            <dt className="text-[12px] tracking-[.06em] text-[rgba(var(--ink),.5)] uppercase">
              Status
            </dt>
            <dd className="mt-1 text-[14px] text-[var(--fx-text)]">Paid</dd>
          </div>
        </dl>
      </div>
    </div>
  )
}
