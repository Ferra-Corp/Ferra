import type { BadgeTone } from "./StatusBadge"
import type { ProjectHealth, ProjectStatus } from "@/_lib/Types/project.types"

export const STATUS_LABEL: Record<ProjectStatus, string> = {
  active: "Active",
  on_hold: "On Hold",
  completed: "Completed",
}

export const STATUS_TONE: Record<ProjectStatus, BadgeTone> = {
  active: "neutral",
  on_hold: "negative",
  completed: "positive",
}

export const HEALTH_LABEL: Record<ProjectHealth, string> = {
  green: "On track",
  amber: "At risk",
  red: "Needs attention",
}

export const HEALTH_COLOR: Record<ProjectHealth, string> = {
  green: "#22c55e",
  amber: "#f59e0b",
  red: "#ef4444",
}

export function HealthIndicator({ health }: { health: ProjectHealth }) {
  return (
    <span className="flex items-center gap-1.5 text-[13px] text-[rgba(var(--ink),.65)]">
      <span
        className="h-2 w-2 shrink-0 rounded-full"
        style={{ backgroundColor: HEALTH_COLOR[health] }}
      />
      {HEALTH_LABEL[health]}
    </span>
  )
}
