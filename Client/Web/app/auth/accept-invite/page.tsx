import type { Metadata } from "next"
import { Suspense } from "react"
import { AcceptInviteForm } from "@/components/auth/AcceptInviteForm"

export const metadata: Metadata = { title: "Accept invite" }

export default function AcceptInvitePage() {
  return (
    <Suspense>
      <AcceptInviteForm />
    </Suspense>
  )
}
