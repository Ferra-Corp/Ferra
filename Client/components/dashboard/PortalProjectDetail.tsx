"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { usePortalProject } from "@/_lib/Contexts/PortalProjectContext"
import { formatDate } from "@/lib/utils"
import { StatusBadge } from "./StatusBadge"
import {
  HealthIndicator,
  STATUS_LABEL,
  STATUS_TONE,
} from "./projectPresentation"
import { LiveComputeCard } from "./LiveComputeCard"
import type { ProjectWithHealth } from "@/_lib/Types/project.types"

export function PortalProjectDetail({ id }: { id: string }) {
  const { fetchProject, fetchComputeHistory } = usePortalProject()
  const [project, setProject] = useState<ProjectWithHealth | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchProject(id)
      .then(setProject)
      .catch((err) =>
        setError(
          err instanceof Error ? err.message : "Could not load this project."
        )
      )
      .finally(() => setLoading(false))
    // Only once, on mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])

  if (loading)
    return <p className="text-[15px] text-[rgba(var(--ink),.65)]">Loading…</p>

  if (error || !project)
    return (
      <p className="text-[15px] text-destructive">
        {error ?? "Project not found."}
      </p>
    )

  const fields: [string, string][] = [
    ["Start date", project.start_date ? formatDate(project.start_date) : "—"],
    ["End date", project.end_date ? formatDate(project.end_date) : "—"],
    ["Budget", project.budget ? Number(project.budget).toLocaleString() : "—"],
    [
      "Accrued cost",
      project.compute_cost_to_date
        ? `$${Number(project.compute_cost_to_date).toFixed(4)}`
        : "—",
    ],
  ]

  return (
    <div className="flex flex-col gap-6">
      <Link
        href="/portal/projects"
        className="flex items-center gap-1.5 text-[13px] font-semibold text-[rgba(var(--ink),.6)] transition-colors hover:text-[var(--fx-text)]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to projects
      </Link>

      <div>
        <span className="eyebrow">Projects</span>
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-semibold text-[var(--fx-text)]">
            {project.name}
          </h1>
          <StatusBadge
            label={STATUS_LABEL[project.status]}
            tone={STATUS_TONE[project.status]}
          />
        </div>
        <div className="mt-2">
          <HealthIndicator health={project.health} />
        </div>
      </div>

      <div className="rounded-xl border border-[rgba(var(--ink),.12)] bg-[var(--fx-bg)] p-6">
        <dl className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {fields.map(([label, value]) => (
            <div key={label}>
              <dt className="text-[12px] tracking-[.06em] text-[rgba(var(--ink),.5)] uppercase">
                {label}
              </dt>
              <dd className="mt-1 text-[15px] text-[var(--fx-text)]">
                {value}
              </dd>
            </div>
          ))}
        </dl>
        {project.description && (
          <p className="mt-6 border-t border-[rgba(var(--ink),.1)] pt-6 text-[14px] text-[rgba(var(--ink),.7)]">
            {project.description}
          </p>
        )}
      </div>

      <LiveComputeCard
        projectId={project.id}
        railwayProjectId={project.railway_project_id}
        fetchComputeHistory={fetchComputeHistory}
      />
    </div>
  )
}
