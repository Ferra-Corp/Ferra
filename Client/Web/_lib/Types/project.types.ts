export type ProjectScope = "internal" | "external"
export type ProjectStatus = "active" | "on_hold" | "completed"
export type ProjectHealth = "green" | "amber" | "red"

export type Project = {
  id: string
  name: string
  description: string | null
  photo_url: string | null
  scope: ProjectScope
  status: ProjectStatus
  featured: boolean
  client_id: string | null
  // DECIMAL columns come back from pg as strings, not numbers
  budget: string | null
  compute_cost_to_date: string | null
  railway_project_id: string | null
  start_date: string | null
  end_date: string | null
  is_published: boolean
  public_tagline: string | null
  public_url: string | null
  public_category: string | null
  display_order: number | null
  created_at: string
  updated_at: string | null
  deleted_at: string | null
}

export type ProjectWithHealth = Project & { health: ProjectHealth }

export type createProjectDTO = Pick<Project, "name" | "scope"> &
  Partial<
    Pick<
      Project,
      | "description"
      | "photo_url"
      | "client_id"
      | "budget"
      | "compute_cost_to_date"
      | "railway_project_id"
      | "start_date"
      | "end_date"
      | "status"
      | "is_published"
      | "public_tagline"
      | "public_url"
      | "public_category"
      | "display_order"
      | "featured"
    >
  >

export type updateProjectDTO = Partial<createProjectDTO>

export type ProjectFilters = {
  scope?: ProjectScope
  client_id?: string
  status?: ProjectStatus
}

export type ComputeHistoryPoint = {
  ts: number
  cpu_usage: number | null
  memory_usage_gb: number | null
}
