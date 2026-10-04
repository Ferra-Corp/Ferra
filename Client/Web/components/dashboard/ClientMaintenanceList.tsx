"use client"

import { useEffect, useState } from "react"
import { Wrench } from "lucide-react"
import { useClientMaintenance } from "@/_lib/Contexts/ClientMaintenanceContext"
import { formatDate } from "@/lib/utils"
import { PageHeader } from "./PageHeader"
import { Pagination } from "./Pagination"
import { usePagination } from "./usePagination"
import type { MaintenanceStatus } from "@/_lib/Types/maintenance.types"

type Filter = "all" | MaintenanceStatus

const FILTERS: { value: Filter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "active", label: "Active" },
  { value: "completed", label: "Completed" },
]

const filterButtonClass = (active: boolean) =>
  `rounded-sm px-3.5 py-1.5 text-[13px] font-semibold transition-colors ${
    active
      ? "bg-[var(--fx-accent)] text-[#f2f2f3]"
      : "text-[var(--fx-text)] hover:bg-[rgba(var(--ink),.07)]"
  }`

export function ClientMaintenanceList() {
  const { maintenances, loading, error, fetchMaintenances } =
    useClientMaintenance()
  const [filter, setFilter] = useState<Filter>("all")
  const { page, setPage, pageCount, pageItems } = usePagination(maintenances)

  useEffect(() => {
    fetchMaintenances(filter === "all" ? undefined : { status: filter })
    // fetchMaintenances is a stable useCallback ref — filter is the real dependency.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter])

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        eyebrow="Maintenance"
        title="Maintenance"
        description="Coverage periods your account is enrolled in, and whether they're currently active."
      />

      <div className="flex gap-1 self-start rounded-[4px] border border-[rgba(var(--ink),.15)] bg-[var(--fx-bg)] p-1">
        {FILTERS.map((f) => (
          <button
            key={f.value}
            type="button"
            className={filterButtonClass(filter === f.value)}
            onClick={() => setFilter(f.value)}
          >
            {f.label}
          </button>
        ))}
      </div>

      {error && <p className="text-xs text-destructive">{error}</p>}

      {loading ? (
        <p className="text-[15px] text-[rgba(var(--ink),.65)]">Loading…</p>
      ) : maintenances.length === 0 ? (
        <p className="text-[15px] text-[rgba(var(--ink),.65)]">
          {filter == "all"
            ? "No maintenance periods found."
            : filter == "active"
              ? "No active maintenance periods found."
              : "No completed maintenance periods found."}
        </p>
      ) : (
        <>
          <div className="flex flex-col gap-4">
            {pageItems.map((m) => (
              <div
                key={m.id}
                className="flex flex-col gap-3 rounded-xl border border-[rgba(var(--ink),.12)] bg-[var(--fx-bg)] px-6 py-5 transition-colors hover:bg-[rgba(var(--ink),.03)] sm:flex-row sm:items-center sm:gap-4"
              >
                <div className="flex min-w-0 items-center gap-4 sm:flex-1">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--fx-tint)] text-[var(--fx-deep)]">
                    <Wrench className="h-[18px] w-[18px]" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[15px] font-medium text-[var(--fx-text)]">
                      {m.title}
                    </p>
                    <p className="mt-1 text-[13px] text-[rgba(var(--ink),.6)]">
                      {formatDate(m.period_start)} – {formatDate(m.period_end)}
                    </p>
                    {m.description && (
                      <p className="mt-1 text-[13px] text-[rgba(var(--ink),.55)]">
                        {m.description}
                      </p>
                    )}
                  </div>
                </div>
                <span
                  className={`shrink-0 ${m.status === "active" ? "tag" : "tag-outline"}`}
                >
                  {m.status === "active" ? "Active" : "Completed"}
                </span>
              </div>
            ))}
          </div>
          <Pagination
            page={page}
            pageCount={pageCount}
            onPageChange={setPage}
          />
        </>
      )}
    </div>
  )
}
