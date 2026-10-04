import { redirect } from "next/navigation"
import { authenticatedFetch } from "@/_lib/Server/authenticatedFetch"
import { PortalShell } from "@/components/dashboard/PortalShell"
import { PortalProviders } from "@/components/dashboard/PortalProviders"

export default async function PortalLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await authenticatedFetch<{ type: "staff" | "client" }>(
    "/authentication/me",
    { method: "GET" }
  )

  if (!session.ok || session.data.type != "staff") redirect("/auth/login")

  return (
    <PortalProviders>
      <PortalShell>{children}</PortalShell>
    </PortalProviders>
  )
}
