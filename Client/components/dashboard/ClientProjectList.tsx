"use client"

import { useEffect } from "react"
import Link from "next/link"
import { FolderKanban } from "lucide-react"
import { useClientProject } from "@/_lib/Contexts/ClientProjectContext"
import { formatDate } from "@/lib/utils"
import { PageHeader } from "./PageHeader"
import { Pagination } from "./Pagination"
import { usePagination } from "./usePagination"
import { StatusBadge } from "./StatusBadge"
import {
  HealthIndicator,
  STATUS_LABEL,
  STATUS_TONE,
} from "./projectPresentation"

export function ClientProjectList() {
  const { projects, loading, error, fetchProjects } = useClientProject()
  const { page, setPage, pageCount, pageItems } = usePagination(projects)

  useEffect(() => {
    fetchProjects()
  }, [fetchProjects])

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        eyebrow="Projects"
        title="Projects"
        description="What we're building for you, and how each one is tracking."
      />

      {error && <p className="text-xs text-destructive">{error}</p>}

      {loading ? (
        <p className="text-[15px] text-[rgba(var(--ink),.65)]">Loading…</p>
      ) : projects.length === 0 ? (
        <p className="text-[15px] text-[rgba(var(--ink),.65)]">
          No projects found.
        </p>
      ) : (
        <>
          <div className="flex flex-col gap-4">
            {pageItems.map((project) => (
              <Link
                key={project.id}
                href={`/client/projects/${project.id}`}
                className="flex flex-col gap-3 rounded-xl border border-[rgba(var(--ink),.12)] bg-[var(--fx-bg)] px-6 py-5 transition-colors hover:bg-[rgba(var(--ink),.03)] sm:flex-row sm:items-center sm:gap-4"
              >
                <div className="flex min-w-0 items-center gap-4 sm:flex-1">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--fx-tint)] text-[var(--fx-deep)]">
                    <FolderKanban className="h-[18px] w-[18px]" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[15px] font-medium text-[var(--fx-text)]">
                      {project.name}
                    </p>
                    <p className="mt-1 text-[13px] text-[rgba(var(--ink),.6)]">
                      {project.start_date && formatDate(project.start_date)}
                      {project.end_date && ` – ${formatDate(project.end_date)}`}
                      {project.budget &&
                        ` · Budget ${Number(project.budget).toLocaleString()}`}
                    </p>
                    {project.description && (
                      <p className="mt-1 text-[13px] text-[rgba(var(--ink),.55)]">
                        {project.description}
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-2 sm:flex-col sm:items-end">
                  <StatusBadge
                    label={STATUS_LABEL[project.status]}
                    tone={STATUS_TONE[project.status]}
                  />
                  <HealthIndicator health={project.health} />
                </div>
              </Link>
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
