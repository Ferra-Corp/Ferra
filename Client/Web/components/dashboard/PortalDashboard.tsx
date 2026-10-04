"use client"

import { useEffect, useMemo, type ReactNode } from "react"
import Link from "next/link"
import {
  Building2,
  FileSpreadsheet,
  FolderKanban,
  ListChecks,
  Scale,
  TrendingDown,
  TrendingUp,
  Wallet,
  type LucideIcon,
} from "lucide-react"
import { useAuth } from "@/_lib/Contexts/AuthContext"
import { usePortalProject } from "@/_lib/Contexts/PortalProjectContext"
import { usePortalTask } from "@/_lib/Contexts/PortalTaskContext"
import { usePortalInvoice } from "@/_lib/Contexts/PortalInvoiceContext"
import { usePortalClient } from "@/_lib/Contexts/PortalClientContext"
import { usePortalBilling } from "@/_lib/Contexts/PortalBillingContext"
import { usePortalExchangeRates } from "@/_lib/Contexts/PortalExchangeRatesContext"
import { formatCurrency, formatDate } from "@/lib/utils"
import { GreetingWeather } from "./GreetingWeather"
import { PageHeader } from "./PageHeader"
import { StatusBadge } from "./StatusBadge"
import { isOverdue } from "./PortalTasks"
import { RevenueExpenditureChart } from "./RevenueExpenditureChart"
import {
  buildRateMap,
  convertToReportingCurrency,
  REPORTING_CURRENCY,
} from "./financeMath"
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

function FinanceCard({
  icon: Icon,
  amount,
  label,
  tone = "neutral",
}: {
  icon: LucideIcon
  amount: number | null
  label: string
  tone?: "neutral" | "positive" | "negative"
}) {
  const toneClass =
    tone === "positive"
      ? "text-[#16a34a]"
      : tone === "negative"
        ? "text-destructive"
        : "text-[var(--fx-text)]"

  return (
    <div className="flex items-center gap-4 rounded-xl border border-[rgba(var(--ink),.12)] bg-[var(--fx-bg)] p-5">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--fx-tint)] text-[var(--fx-deep)]">
        <Icon className="h-[18px] w-[18px]" />
      </span>
      <div className="min-w-0">
        <p className={`truncate text-2xl font-semibold ${toneClass}`}>
          {amount == null ? "—" : formatCurrency(amount, REPORTING_CURRENCY)}
        </p>
        <p className="text-[13px] text-[rgba(var(--ink),.6)]">{label}</p>
      </div>
    </div>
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

export function PortalDashboard() {
  const { session } = useAuth()
  const permissions = session?.type === "staff" ? session.profile.permissions : []
  const canViewProjects =
    permissions.includes("project.manage") || permissions.includes("project.delete")
  const canViewTasks = permissions.includes("task.manage")
  const canViewInvoices = permissions.includes("invoice.manage")
  const canViewClients =
    permissions.includes("client.manage") || permissions.includes("client.invite")
  const canViewBilling = permissions.includes("billing.manage")

  const { projects, loading: projectsLoading, fetchProjects } = usePortalProject()
  const { tasks, loading: tasksLoading, fetchTasks } = usePortalTask()
  const { invoices, loading: invoicesLoading, fetchInvoices } = usePortalInvoice()
  const { clients, fetchClients } = usePortalClient()
  const { billings, fetchBillings } = usePortalBilling()
  const { exchangeRates, fetchExchangeRates } = usePortalExchangeRates()

  useEffect(() => {
    fetchProjects()
    fetchTasks()
    fetchInvoices()
    fetchClients()
    fetchBillings()
    fetchExchangeRates()
  }, [
    fetchProjects,
    fetchTasks,
    fetchInvoices,
    fetchClients,
    fetchBillings,
    fetchExchangeRates,
  ])

  const activeProjects = useMemo(
    () => projects.filter((p) => p.status === "active"),
    [projects]
  )
  const overdueTasks = useMemo(
    () =>
      tasks
        .filter(isOverdue)
        .sort(
          (a, b) => new Date(a.due_date!).getTime() - new Date(b.due_date!).getTime()
        ),
    [tasks]
  )
  const outstandingInvoices = useMemo(
    () => invoices.filter((i) => i.status === "sent" || i.status === "overdue"),
    [invoices]
  )
  const activeClients = useMemo(() => clients.filter((c) => c.is_active), [clients])

  const rateMap = useMemo(() => buildRateMap(exchangeRates), [exchangeRates])

  const { revenueKES, expenditureKES } = useMemo(() => {
    let revenue = 0,
      expenditure = 0

    for (const entry of billings) {
      const converted = convertToReportingCurrency(entry.amount, entry.currency, rateMap)

      if (converted == null) continue
      if (entry.type === "revenue") revenue += converted
      else expenditure += converted
    }

    return { revenueKES: revenue, expenditureKES: expenditure }
  }, [billings, rateMap])

  const potentialCashKES = useMemo(() => {
    let total = 0

    for (const invoice of outstandingInvoices) {
      const converted = convertToReportingCurrency(invoice.amount, invoice.currency, rateMap)

      if (converted != null) total += converted
    }

    return total
  }, [outstandingInvoices, rateMap])

  const pnlKES = revenueKES - expenditureKES

  const projectNames = useMemo(
    () => Object.fromEntries(projects.map((p) => [p.id, p.name])),
    [projects]
  )

  return (
    <div className="flex flex-col gap-8">
      <GreetingWeather />

      <PageHeader
        eyebrow="Overview"
        title="Dashboard"
        description="A quick look at what's happening across every client and project."
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {canViewProjects && (
          <StatCard
            icon={FolderKanban}
            count={activeProjects.length}
            label="Active projects"
            href="/portal/projects"
          />
        )}
        {canViewTasks && (
          <StatCard
            icon={ListChecks}
            count={overdueTasks.length}
            label="Overdue tasks"
            href="/portal/tasks"
          />
        )}
        {canViewInvoices && (
          <StatCard
            icon={FileSpreadsheet}
            count={outstandingInvoices.length}
            label="Outstanding invoices"
            href="/portal/invoices"
          />
        )}
        {canViewClients && (
          <StatCard
            icon={Building2}
            count={activeClients.length}
            label="Active clients"
            href="/portal/clients"
          />
        )}
      </div>

      {(canViewProjects || canViewTasks) && (
        <div className="flex flex-col gap-4 lg:flex-row">
          {canViewProjects && (
            <SummaryCard
              title="Active projects"
              viewAllHref="/portal/projects"
              isEmpty={!projectsLoading && activeProjects.length === 0}
              emptyLabel="No active projects right now."
            >
              {activeProjects.slice(0, MAX_ITEMS).map((project) => (
                <Link
                  key={project.id}
                  href={`/portal/projects/${project.id}`}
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
          )}

          {canViewTasks && (
            <SummaryCard
              title="Overdue tasks"
              viewAllHref="/portal/tasks"
              isEmpty={!tasksLoading && overdueTasks.length === 0}
              emptyLabel="Nothing overdue — everyone's caught up."
            >
              {overdueTasks.slice(0, MAX_ITEMS).map((task) => (
                <div
                  key={task.id}
                  className="flex items-center justify-between gap-3 rounded-sm px-2 py-2"
                >
                  <div className="min-w-0">
                    <p className="truncate text-[14px] text-[var(--fx-text)]">
                      {task.title}
                    </p>
                    <p className="truncate text-[12px] text-[rgba(var(--ink),.55)]">
                      {projectNames[task.project_id] ?? "Unknown project"}
                    </p>
                  </div>
                  <span className="shrink-0 text-[12px] font-semibold text-destructive">
                    {formatDate(task.due_date!)}
                  </span>
                </div>
              ))}
            </SummaryCard>
          )}
        </div>
      )}

      {(canViewBilling || canViewInvoices) && (
        <div>
          <h2 className="mb-4 text-lg font-semibold text-[var(--fx-text)]">
            Finances
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {canViewBilling && (
              <FinanceCard icon={TrendingUp} amount={revenueKES} label="Revenue" />
            )}
            {canViewBilling && (
              <FinanceCard
                icon={TrendingDown}
                amount={expenditureKES}
                label="Expenditure"
              />
            )}
            {canViewBilling && (
              <FinanceCard
                icon={Scale}
                amount={pnlKES}
                label="Profit & loss"
                tone={pnlKES >= 0 ? "positive" : "negative"}
              />
            )}
            {canViewInvoices && (
              <FinanceCard
                icon={Wallet}
                amount={potentialCashKES}
                label="Potential cash (outstanding invoices)"
              />
            )}
          </div>
        </div>
      )}

      {canViewBilling && (
        <RevenueExpenditureChart billings={billings} exchangeRates={exchangeRates} />
      )}

      {canViewInvoices && outstandingInvoices.length > 0 && (
        <SummaryCard
          title="Outstanding invoices"
          viewAllHref="/portal/invoices"
          isEmpty={false}
          emptyLabel=""
        >
          {outstandingInvoices.slice(0, MAX_ITEMS).map((invoice) => (
            <Link
              key={invoice.id}
              href="/portal/invoices"
              className="flex items-center justify-between gap-3 rounded-sm px-2 py-2 transition-colors hover:bg-[rgba(var(--ink),.05)]"
            >
              <div className="min-w-0">
                <p className="truncate text-[14px] text-[var(--fx-text)]">
                  {invoice.invoice_number}
                </p>
                <p className="text-[12px] text-[rgba(var(--ink),.55)]">
                  {formatCurrency(invoice.amount, invoice.currency)}
                </p>
              </div>
              <StatusBadge
                label={INVOICE_STATUS_LABEL[invoice.status]}
                tone={INVOICE_STATUS_TONE[invoice.status]}
              />
            </Link>
          ))}
        </SummaryCard>
      )}
    </div>
  )
}
