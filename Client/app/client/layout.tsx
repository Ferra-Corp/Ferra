import { redirect } from "next/navigation"
import { authenticatedFetch } from "@/_lib/Server/authenticatedFetch"
import { ClientPortalShell } from "@/components/dashboard/ClientPortalShell"
import { ClientProviders } from "@/components/dashboard/ClientProviders"

export default async function ClientLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await authenticatedFetch<{ type: "staff" | "client" }>(
    "/authentication/me",
    { method: "GET" }
  )

  if (!session.ok || session.data.type != "client") redirect("/auth/login")

  return (
    <ClientProviders>
      <ClientPortalShell>{children}</ClientPortalShell>
    </ClientProviders>
  )
}
