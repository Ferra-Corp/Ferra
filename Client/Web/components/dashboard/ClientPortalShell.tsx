"use client"

import { useEffect, useState } from "react"
import {
  LayoutDashboard,
  FileText,
  FolderKanban,
  FileSpreadsheet,
  CreditCard,
  Wrench,
} from "lucide-react"
import { useAuth } from "@/_lib/Contexts/AuthContext"
import { useSocket } from "@/_lib/Contexts/SocketContext"
import { Sidebar, type SidebarGroup } from "./Sidebar"
import { MobileTopBar } from "./MobileTopBar"

const groups: SidebarGroup[] = [
  {
    label: "Overview",
    items: [{ href: "/client", label: "Dashboard", icon: LayoutDashboard }],
  },
  {
    label: "Projects",
    items: [
      { href: "/client/proposals", label: "Proposals", icon: FileText },
      { href: "/client/projects", label: "Projects", icon: FolderKanban },
    ],
  },
  {
    label: "Billing",
    items: [
      { href: "/client/invoices", label: "Invoices", icon: FileSpreadsheet },
      { href: "/client/payments", label: "Payments", icon: CreditCard },
    ],
  },
  {
    label: "Maintenance",
    items: [
      { href: "/client/maintenance", label: "Maintenance", icon: Wrench },
    ],
  },
]

// The server layout already redirected unauthenticated/wrong-type sessions
// before this ever renders — this is purely display + the socket connection.
export function ClientPortalShell({ children }: { children: React.ReactNode }) {
  const { session, loading } = useAuth()
  const { connect, disconnect } = useSocket()
  const [mobileNavOpen, setMobileNavOpen] = useState(false)

  useEffect(() => {
    connect()

    return () => disconnect()
  }, [connect, disconnect])

  const displayName =
    session?.type == "client" ? session.profile.contact_name : ""
  const email = session?.type == "client" ? session.profile.email : ""

  return (
    <div className="flex flex-col lg:flex-row lg:gap-4 lg:p-4 print:gap-0 print:p-0">
      <MobileTopBar homeHref="/client" onOpenMenu={() => setMobileNavOpen(true)} />
      <Sidebar
        groups={groups}
        homeHref="/client"
        accountHref="/client/account"
        displayName={displayName}
        email={email}
        loading={loading}
        mobileNavOpen={mobileNavOpen}
        onMobileNavOpenChange={setMobileNavOpen}
      />
      <main className="min-h-[calc(100vh-2rem)] flex-1 p-4 sm:p-6 lg:p-8 print:min-h-0 print:p-0">
        {children}
      </main>
    </div>
  )
}
