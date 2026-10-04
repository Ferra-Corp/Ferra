import { Suspense } from "react"
import { PaymentResult } from "@/components/dashboard/PaymentResult"

export default function PaymentResultPage() {
  return (
    <Suspense>
      <PaymentResult />
    </Suspense>
  )
}
