"use client"

import { useEffect, type ReactNode } from "react"
import Link from "next/link"
import {
  FileSpreadsheet,
  FileText,
  FolderKanban,
  type LucideIcon,
  Wrench,
} from "lucide-react"
import { useClientMaintenance } from "@/_lib/Contexts/ClientMaintenanceContext"
import { useClientInvoice } from "@/_lib/Contexts/ClientInvoiceContext"
import { useClientProject } from "@/_lib/Contexts/ClientProjectContext"
import { useClientProposal } from "@/_lib/Contexts/ClientProposalContext"
import { formatCurrency } from "@/lib/utils"
import { ComputeSummaryChart } from "./ComputeSummaryChart"
import { GreetingWeather } from "./GreetingWeather"
import { PageHeader } from "./PageHeader"
import { StatusBadge } from "./StatusBadge"
import {
  HealthIndicator,
  STATUS_LABEL,
  STATUS_TONE,
} from "./projectPresentation"
import {
  STATUS_LABEL as INVOICE_STATUS_LABEL,
  STATUS_TONE as INVOICE_STATUS_TONE,
} from "./ClientInvoiceList"

const MAX_ITEMS = 5

function StatCard({
  icon: Icon,
  count,
  label,
  href,
}: {
  icon: LucideIcon
  count: number
  label: string
  href: string
}) {
  return (
    <Link
      href={href}
      className="flex items-center gap-4 rounded-xl border border-[rgba(var(--ink),.12)] bg-[var(--fx-bg)] p-5 transition-colors hover:bg-[rgba(var(--ink),.03)]"
    >
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--fx-tint)] text-[var(--fx-deep)]">
        <Icon className="h-[18px] w-[18px]" />
      </span>
      <div>
        <p className="text-2xl font-semibold text-[var(--fx-text)]">{count}</p>
        <p className="text-[13px] text-[rgba(var(--ink),.6)]">{label}</p>
      </div>
    </Link>
  )
}

function SummaryCard({
  title,
  viewAllHref,
  isEmpty,
  emptyLabel,
  children,
}: {
  title: string
  viewAllHref: string
  isEmpty: boolean
  emptyLabel: string
  children: ReactNode
}) {
  return (
    <div className="flex-1 rounded-xl border border-[rgba(var(--ink),.12)] bg-[var(--fx-bg)] p-6">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-[var(--fx-text)]">{title}</h2>
        <Link
          href={viewAllHref}
          className="text-[13px] font-semibold text-[var(--fx-accent)] hover:underline"
        >
          View all
        </Link>
      </div>
      <div className="mt-4 flex flex-col gap-1">
        {isEmpty ? (
          <p className="text-[13px] text-[rgba(var(--ink),.6)]">{emptyLabel}</p>
        ) : (
          children
        )}
      </div>
    </div>
  )
}

export function ClientDashboard() {
  const {
    projects,
    loading: projectsLoading,
    fetchProjects,
  } = useClientProject()
  const {
    invoices,
    loading: invoicesLoading,
    fetchInvoices,
  } = useClientInvoice()
  const { proposals, fetchProposals } = useClientProposal()
  const { maintenances, fetchMaintenances } = useClientMaintenance()

  useEffect(() => {
    fetchProjects()
    fetchInvoices()
    fetchProposals()
    fetchMaintenances()
  }, [fetchProjects, fetchInvoices, fetchProposals, fetchMaintenances])

  const activeProjects = projects.filter((p) => p.status === "active")
  const outstandingInvoices = invoices.filter(
    (i) => i.status === "sent" || i.status === "overdue"
  )
  const pendingProposals = proposals.filter((p) => p.status === "sent")
  const activeMaintenance = maintenances.filter((m) => m.status === "active")

  return (
    <div className="flex flex-col gap-8">
      <GreetingWeather />

      <PageHeader
        eyebrow="Overview"
        title="Dashboard"
        description="A quick look at everything on your account."
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          icon={FolderKanban}
          count={activeProjects.length}
          label="Active projects"
          href="/client/projects"
        />
        <StatCard
          icon={FileSpreadsheet}
          count={outstandingInvoices.length}
          label="Outstanding invoices"
          href="/client/invoices"
        />
        <StatCard
          icon={FileText}
          count={pendingProposals.length}
          label="Pending proposals"
          href="/client/proposals"
        />
        <StatCard
          icon={Wrench}
          count={activeMaintenance.length}
          label="Active maintenance"
          href="/client/maintenance"
        />
      </div>

      <ComputeSummaryChart projects={projects} />

      <div className="flex flex-col gap-4 lg:flex-row">
        <SummaryCard
          title="Active projects"
          viewAllHref="/client/projects"
          isEmpty={!projectsLoading && activeProjects.length === 0}
          emptyLabel="No active projects right now."
        >
          {activeProjects.slice(0, MAX_ITEMS).map((project) => (
            <Link
              key={project.id}
              href={`/client/projects/${project.id}`}
              className="flex items-center justify-between gap-3 rounded-sm px-2 py-2 transition-colors hover:bg-[rgba(var(--ink),.05)]"
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <HealthIndicator health={project.health} />
                <span className="truncate text-[14px] text-[var(--fx-text)]">
                  {project.name}
                </span>
              </div>
              <StatusBadge
                label={STATUS_LABEL[project.status]}
                tone={STATUS_TONE[project.status]}
              />
            </Link>
          ))}
        </SummaryCard>

        <SummaryCard
          title="Outstanding invoices"
          viewAllHref="/client/invoices"
          isEmpty={!invoicesLoading && outstandingInvoices.length === 0}
          emptyLabel="Nothing outstanding — you're all caught up."
        >
          {outstandingInvoices.slice(0, MAX_ITEMS).map((invoice) => (
            <div
              key={invoice.id}
              className="flex items-center justify-between gap-3 rounded-sm px-2 py-2"
            >
              <div className="min-w-0">
                <p className="truncate text-[14px] text-[var(--fx-text)]">
                  {invoice.invoice_number}
                </p>
                <p className="text-[12px] text-[rgba(var(--ink),.55)]">
                  {formatCurrency(invoice.amount, invoice.currency)}
                </p>
              </div>
              {invoice.payment_url ? (
                <a
                  href={invoice.payment_url}
                  className="btn btn-primary btn-sm"
                >
                  Pay now
                </a>
              ) : (
                <StatusBadge
                  label={INVOICE_STATUS_LABEL[invoice.status]}
                  tone={INVOICE_STATUS_TONE[invoice.status]}
                />
              )}
            </div>
          ))}
        </SummaryCard>
      </div>
    </div>
  )
}
