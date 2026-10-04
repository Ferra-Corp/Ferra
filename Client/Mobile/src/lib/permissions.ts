// Factors the permission-boolean checks that were inlined in the Dashboard
// screen (Phase 0) so the Work hub and its list/detail screens don't each
// re-type the same permission strings.

export function canViewProjects(permissions: string[]): boolean {
  return permissions.includes("project.manage") || permissions.includes("project.delete")
}

export function canDeleteProjects(permissions: string[]): boolean {
  return permissions.includes("project.delete")
}

// Also gates the Task-status quick action.
export function canViewTasks(permissions: string[]): boolean {
  return permissions.includes("task.manage")
}

export function canManageTasks(permissions: string[]): boolean {
  return permissions.includes("task.manage")
}

export function canViewClients(permissions: string[]): boolean {
  return permissions.includes("client.manage") || permissions.includes("client.invite")
}

// Also gates the Client activate/deactivate quick action.
export function canManageClients(permissions: string[]): boolean {
  return permissions.includes("client.manage")
}

export function canViewBilling(permissions: string[]): boolean {
  return permissions.includes("billing.manage")
}

export function canViewInvoices(permissions: string[]): boolean {
  return permissions.includes("invoice.manage")
}

export function canViewProposals(permissions: string[]): boolean {
  return permissions.includes("proposal.manage")
}

export function canViewMaintenance(permissions: string[]): boolean {
  return permissions.includes("maintenance.manage")
}
