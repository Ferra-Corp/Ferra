"use client"

import { useEffect, useMemo, useState } from "react"
import { ChevronDown, ChevronUp, History } from "lucide-react"
import { usePortalAudit } from "@/_lib/Contexts/PortalAuditContext"
import { formatDateTime } from "@/lib/utils"
import { PageHeader } from "./PageHeader"
import { Pagination } from "./Pagination"
import { usePagination } from "./usePagination"
import { RequirePermission } from "./RequirePermission"
import { StatusBadge, type BadgeTone } from "./StatusBadge"
import type { AuditActorType, AuditEntry } from "@/_lib/Types/audit.types"

type NameMap = Record<string, string>

const ACTOR_LABEL: Record<AuditActorType, string> = {
  staff: "Staff",
  client: "Client",
  system: "System",
}

const selectClass =
  "h-9 min-w-0 max-w-[220px] truncate rounded-md border border-[rgba(var(--ink),.15)] bg-[var(--fx-bg)] px-2.5 text-[13px] text-[var(--fx-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--fx-accent)]"

function actionTone(action: string | null): BadgeTone {
  if (!action) return "neutral"

  const lower = action.toLowerCase()

  if (lower.includes("delete") || lower.includes("disable")) return "negative"
  if (
    lower.includes("create") ||
    lower.includes("enable") ||
    lower.includes("activate")
  )
    return "positive"

  return "neutral"
}

export function PortalAuditLog() {
  const { entries, loading, error, fetchEntries } = usePortalAudit()
  const [actorNames, setActorNames] = useState<NameMap>({})
  const [entityTypeFilter, setEntityTypeFilter] = useState("all")
  const [actorTypeFilter, setActorTypeFilter] = useState<"all" | AuditActorType>(
    "all"
  )
  const [expanded, setExpanded] = useState<string | null>(null)

  useEffect(() => {
    fetchEntries()
  }, [fetchEntries])

  useEffect(() => {
    Promise.all([
      fetch("/api/portal/users")
        .then((r) => (r.ok ? r.json() : []))
        .catch(() => []),
      fetch("/api/portal/clients")
        .then((r) => (r.ok ? r.json() : []))
        .catch(() => []),
    ]).then(([staff, clients]) => {
      const map: NameMap = {}

      for (const s of staff as { id: string; first_name: string; last_name: string }[])
        map[s.id] = `${s.first_name} ${s.last_name}`

      for (const c of clients as { id: string; contact_name: string }[])
        map[c.id] = c.contact_name

      setActorNames(map)
    })
    // Only once, on mount — a static lookup table for display purposes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const entityTypes = useMemo(
    () =>
      Array.from(
        new Set(
          entries.map((e) => e.entity_type).filter((v): v is string => !!v)
        )
      ).sort(),
    [entries]
  )

  const filtered = useMemo(
    () =>
      entries.filter((e) => {
        if (entityTypeFilter !== "all" && e.entity_type !== entityTypeFilter)
          return false
        if (actorTypeFilter !== "all" && e.actor_type !== actorTypeFilter)
          return false
        return true
      }),
    [entries, entityTypeFilter, actorTypeFilter]
  )

  const { page, setPage, pageCount, pageItems } = usePagination(filtered, 15)

  const actorLabel = (entry: AuditEntry) => {
    if (entry.actor_type === "system" || !entry.user_id) return "System"

    return actorNames[entry.user_id] ?? entry.user_id.slice(0, 8)
  }

  return (
    <RequirePermission anyOf={["audit.view"]}>
    <div className="flex flex-col gap-8">
      <PageHeader
        eyebrow="Admin"
        title="Audit Log"
        description="A record of who did what across staff and client accounts — most recent first, capped at the last 200 entries."
      />

      <div className="flex flex-wrap items-center gap-3">
        <select
          value={actorTypeFilter}
          onChange={(e) =>
            setActorTypeFilter(e.target.value as "all" | AuditActorType)
          }
          className={selectClass}
        >
          <option value="all">All actors</option>
          <option value="staff">Staff</option>
          <option value="client">Client</option>
          <option value="system">System</option>
        </select>
        <select
          value={entityTypeFilter}
          onChange={(e) => setEntityTypeFilter(e.target.value)}
          className={selectClass}
        >
          <option value="all">All entities</option>
          {entityTypes.map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </select>
      </div>

      {error && <p className="text-xs text-destructive">{error}</p>}

      {loading ? (
        <p className="text-[15px] text-[rgba(var(--ink),.65)]">Loading…</p>
      ) : filtered.length === 0 ? (
        <p className="text-[15px] text-[rgba(var(--ink),.65)]">
          No audit entries found.
        </p>
      ) : (
        <>
          <div className="flex flex-col gap-2">
            {pageItems.map((entry) => {
              const isExpanded = expanded === entry.id,
                hasDetail = !!(entry.old_values || entry.new_values)

              return (
                <div
                  key={entry.id}
                  className="rounded-xl border border-[rgba(var(--ink),.12)] bg-[var(--fx-bg)] px-5 py-4"
                >
                  <button
                    type="button"
                    onClick={() =>
                      hasDetail && setExpanded(isExpanded ? null : entry.id)
                    }
                    className={`flex w-full flex-col gap-3 text-left sm:flex-row sm:items-center sm:gap-4 ${
                      hasDetail ? "cursor-pointer" : "cursor-default"
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-4 sm:flex-1">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--fx-tint)] text-[var(--fx-deep)]">
                        <History className="h-4 w-4" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[14px] font-medium text-[var(--fx-text)]">
                          {actorLabel(entry)}{" "}
                          <span className="font-normal text-[rgba(var(--ink),.55)]">
                            ({ACTOR_LABEL[entry.actor_type ?? "system"]})
                          </span>
                        </p>
                        <p className="mt-0.5 truncate text-[13px] text-[rgba(var(--ink),.6)]">
                          {entry.entity_type ?? "—"}
                          {entry.entity_id
                            ? ` · ${entry.entity_id.slice(0, 8)}`
                            : ""}
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-3 sm:flex-nowrap sm:gap-4">
                      <StatusBadge
                        label={entry.action ?? "—"}
                        tone={actionTone(entry.action)}
                      />
                      <span className="shrink-0 text-right text-[12px] text-[rgba(var(--ink),.5)] sm:w-[150px]">
                        {formatDateTime(entry.created_at)}
                      </span>
                      {hasDetail &&
                        (isExpanded ? (
                          <ChevronUp className="h-4 w-4 shrink-0 text-[rgba(var(--ink),.4)]" />
                        ) : (
                          <ChevronDown className="h-4 w-4 shrink-0 text-[rgba(var(--ink),.4)]" />
                        ))}
                    </div>
                  </button>

                  {isExpanded && hasDetail && (
                    <div className="mt-4 grid grid-cols-1 gap-4 border-t border-[rgba(var(--ink),.1)] pt-4 sm:grid-cols-2">
                      {entry.old_values && (
                        <div>
                          <p className="mb-1.5 text-[11px] font-semibold tracking-[.06em] text-[rgba(var(--ink),.5)] uppercase">
                            Before
                          </p>
                          <pre className="overflow-x-auto rounded-md bg-[rgba(var(--ink),.04)] p-3 text-[12px] text-[rgba(var(--ink),.75)]">
                            {JSON.stringify(entry.old_values, null, 2)}
                          </pre>
                        </div>
                      )}
                      {entry.new_values && (
                        <div>
                          <p className="mb-1.5 text-[11px] font-semibold tracking-[.06em] text-[rgba(var(--ink),.5)] uppercase">
                            After
                          </p>
                          <pre className="overflow-x-auto rounded-md bg-[rgba(var(--ink),.04)] p-3 text-[12px] text-[rgba(var(--ink),.75)]">
                            {JSON.stringify(entry.new_values, null, 2)}
                          </pre>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
          <Pagination page={page} pageCount={pageCount} onPageChange={setPage} />
        </>
      )}
    </div>
    </RequirePermission>
  )
}
