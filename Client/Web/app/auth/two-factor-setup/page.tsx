import type { Metadata } from "next"
import { Suspense } from "react"
import { TwoFactorSetupForm } from "@/components/auth/TwoFactorSetupForm"

export const metadata: Metadata = { title: "Set up two-factor" }

export default function TwoFactorSetupPage() {
  return (
    <Suspense>
      <TwoFactorSetupForm />
    </Suspense>
  )
}
