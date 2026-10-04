import type { Metadata } from "next"
import { Suspense } from "react"
import { TwoFactorForm } from "@/components/auth/TwoFactorForm"

export const metadata: Metadata = { title: "Two-factor check" }

export default function TwoFactorPage() {
  return (
    <Suspense>
      <TwoFactorForm />
    </Suspense>
  )
}
