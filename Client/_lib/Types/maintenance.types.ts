export type MaintenanceStatus = "active" | "completed"

export type Maintenance = {
  id: string
  client_id: string
  project_id: string | null
  title: string
  period_start: string
  period_end: string
  status: MaintenanceStatus
  description: string | null
  created_at: string
  updated_at: string | null
  deleted_at: string | null
}

export type createMaintenanceDTO = Pick<
  Maintenance,
  "client_id" | "title" | "period_start" | "period_end"
> &
  Partial<Pick<Maintenance, "project_id" | "status" | "description">>
export type updateMaintenanceDTO = Partial<createMaintenanceDTO>

export type MaintenanceFilters = {
  client_id?: string
  project_id?: string
  status?: MaintenanceStatus
}
