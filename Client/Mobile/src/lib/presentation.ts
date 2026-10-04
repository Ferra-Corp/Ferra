import type { BadgeTone } from "@/components/ui/badge"
import type {
  InvoiceStatus,
  MaintenanceStatus,
  ProjectHealth,
  ProjectStatus,
  ProposalStatus,
  TaskStatus,
} from "./types"

// Ported from components/dashboard/projectPresentation.tsx and ClientInvoiceList.tsx.

export const PROJECT_STATUS_LABEL: Record<ProjectStatus, string> = {
  active: "Active",
  on_hold: "On Hold",
  completed: "Completed",
}

export const PROJECT_STATUS_TONE: Record<ProjectStatus, BadgeTone> = {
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

export const INVOICE_STATUS_LABEL: Record<InvoiceStatus, string> = {
  draft: "Draft",
  sent: "Sent",
  paid: "Paid",
  overdue: "Overdue",
  void: "Void",
}

export const INVOICE_STATUS_TONE: Record<InvoiceStatus, BadgeTone> = {
  draft: "neutral",
  sent: "neutral",
  paid: "positive",
  overdue: "negative",
  void: "negative",
}

// Ported from PortalTasks.tsx.
export const TASK_STATUS_LABEL: Record<TaskStatus, string> = {
  todo: "To do",
  in_progress: "In progress",
  blocked: "Blocked",
  done: "Done",
}

export const TASK_STATUS_TONE: Record<TaskStatus, BadgeTone> = {
  todo: "neutral",
  in_progress: "neutral",
  blocked: "negative",
  done: "positive",
}

// Ported from PortalProposals.tsx.
export const PROPOSAL_STATUS_LABEL: Record<ProposalStatus, string> = {
  draft: "Draft",
  sent: "Sent",
  accepted: "Accepted",
  rejected: "Rejected",
}

export const PROPOSAL_STATUS_TONE: Record<ProposalStatus, BadgeTone> = {
  draft: "neutral",
  sent: "neutral",
  accepted: "positive",
  rejected: "negative",
}

// Ported from PortalMaintenance.tsx.
export const MAINTENANCE_STATUS_LABEL: Record<MaintenanceStatus, string> = {
  active: "Active",
  completed: "Completed",
}

export const MAINTENANCE_STATUS_TONE: Record<MaintenanceStatus, BadgeTone> = {
  active: "positive",
  completed: "neutral",
}
