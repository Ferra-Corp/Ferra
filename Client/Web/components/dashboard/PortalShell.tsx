"use client"

import { useEffect, useState } from "react"
import {
  LayoutDashboard,
  Users,
  ShieldCheck,
  Building2,
  FileText,
  Wrench,
  FolderKanban,
  ListChecks,
  Receipt,
  FileSpreadsheet,
  CreditCard,
  Coins,
  ArrowLeftRight,
  UsersRound,
  Mail,
  Quote,
  Settings,
  History,
  CalendarClock,
} from "lucide-react"
import { useAuth } from "@/_lib/Contexts/AuthContext"
import { useSocket } from "@/_lib/Contexts/SocketContext"
import { Sidebar, type SidebarGroup } from "./Sidebar"
import { MobileTopBar } from "./MobileTopBar"

const groups: SidebarGroup[] = [
  {
    label: "Overview",
    items: [{ href: "/portal", label: "Dashboard", icon: LayoutDashboard }],
  },
  {
    label: "HR",
    items: [
      {
        href: "/portal/users",
        label: "Staff",
        icon: Users,
        permissions: ["staff.manage", "staff.title.manage", "staff.invite"],
      },
      {
        href: "/portal/roles",
        label: "Roles & Permissions",
        icon: ShieldCheck,
        permissions: ["rbac.manage"],
      },
    ],
  },
  {
    label: "Clients",
    items: [
      {
        href: "/portal/clients",
        label: "Clients",
        icon: Building2,
        permissions: ["client.manage", "client.invite"],
      },
      {
        href: "/portal/proposals",
        label: "Proposals",
        icon: FileText,
        permissions: ["proposal.manage"],
      },
      {
        href: "/portal/maintenance",
        label: "Maintenance",
        icon: Wrench,
        permissions: ["maintenance.manage"],
      },
    ],
  },
  {
    label: "Projects",
    items: [
      {
        href: "/portal/projects",
        label: "Projects",
        icon: FolderKanban,
        permissions: ["project.manage", "project.delete"],
      },
      {
        href: "/portal/tasks",
        label: "Tasks",
        icon: ListChecks,
        permissions: ["task.manage"],
      },
    ],
  },
  {
    label: "Finance",
    items: [
      {
        href: "/portal/billing",
        label: "Billing",
        icon: Receipt,
        permissions: ["billing.manage"],
      },
      {
        href: "/portal/invoices",
        label: "Invoices",
        icon: FileSpreadsheet,
        permissions: ["invoice.manage"],
      },
      {
        href: "/portal/payments",
        label: "Payments",
        icon: CreditCard,
        permissions: ["payment.manage"],
      },
      {
        href: "/portal/currencies",
        label: "Currencies",
        icon: Coins,
        permissions: ["currency.manage"],
      },
      {
        href: "/portal/exchange-rates",
        label: "Exchange Rates",
        icon: ArrowLeftRight,
        permissions: ["exchange_rate.manage"],
      },
    ],
  },
  {
    label: "Marketing",
    items: [
      {
        href: "/portal/team",
        label: "Team",
        icon: UsersRound,
        permissions: ["team.manage"],
      },
      {
        href: "/portal/testimonials",
        label: "Testimonials",
        icon: Quote,
        permissions: ["testimonial.manage"],
      },
      {
        href: "/portal/contact",
        label: "Contact Submissions",
        icon: Mail,
        permissions: ["contact.view"],
      },
    ],
  },
  {
    label: "Admin",
    items: [
      {
        href: "/portal/settings",
        label: "Site Settings",
        icon: Settings,
        permissions: ["settings.manage"],
      },
      {
        href: "/portal/audit",
        label: "Audit Log",
        icon: History,
        permissions: ["audit.view"],
      },
      {
        href: "/portal/events",
        label: "Events",
        icon: CalendarClock,
        permissions: ["event.create", "event.edit", "event.delete"],
      },
    ],
  },
]

// The server layout already redirected unauthenticated/wrong-type sessions
// before this ever renders — this is purely display + the socket connection.
export function PortalShell({ children }: { children: React.ReactNode }) {
  const { session, loading } = useAuth()
  const { connect, disconnect } = useSocket()
  const [mobileNavOpen, setMobileNavOpen] = useState(false)

  useEffect(() => {
    connect()

    return () => disconnect()
  }, [connect, disconnect])

  const displayName =
    session?.type === "staff"
      ? `${session.profile.first_name} ${session.profile.last_name}`
      : ""
  const email = session?.type === "staff" ? session.profile.email : ""
  const permissions =
    session?.type === "staff" ? session.profile.permissions : []

  // While the session is still resolving (every fresh page load — AuthContext
  // has no SSR hydration, it fetches client-side), `permissions` is briefly
  // empty. Filtering against that would collapse the nav to just Dashboard
  // and then pop the rest back in a beat later, for every user regardless of
  // their real access. Show the unfiltered nav until we actually know.
  const visibleGroups = loading
    ? groups
    : groups
        .map((group) => ({
          ...group,
          items: group.items.filter(
            (item) =>
              !item.permissions ||
              item.permissions.some((p) => permissions.includes(p))
          ),
        }))
        .filter((group) => group.items.length > 0)

  return (
    <div className="flex flex-col lg:flex-row lg:gap-4 lg:p-4 print:gap-0 print:p-0">
      <MobileTopBar
        homeHref="/portal"
        onOpenMenu={() => setMobileNavOpen(true)}
      />
      <Sidebar
        groups={visibleGroups}
        homeHref="/portal"
        accountHref="/portal/account"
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
