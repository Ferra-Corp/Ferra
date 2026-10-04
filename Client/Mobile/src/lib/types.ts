// Staff-only subset of the web's `_lib/Types/authentication.types.ts` —
// mobile v1 doesn't support client accounts.
export type StaffProfile = {
  id: string
  email: string
  first_name: string
  last_name: string
  job_title: string | null
  roles: string[]
  permissions: string[]
  two_factor_configured: boolean
}

export type Session = { type: "staff"; profile: StaffProfile }

// Decoded JWT access-token claims, as returned verbatim by GET /authentication/me.
export type StaffTokenPayload = {
  sub: string
  type: "staff"
  email: string
  first_name: string
  last_name: string
  job_title: string | null
  roles: string[]
  permissions: string[]
  two_factor_configured: boolean
  token_version: number
}

export type TwoFactorSetupRequired = {
  requires_2fa_setup: true
  setup_token: string
}

export type TwoFactorChallengeRequired = {
  requires_2fa_challenge: true
  challenge_token: string
}

export type StaffLoginResult =
  TwoFactorSetupRequired | TwoFactorChallengeRequired

export type EnrollTwoFactorResult = {
  secret: string
  otpauth_url: string
  qr_code_data_url: string
}

export type AuthTokens = { access_token: string; refresh_token: string }

export type ConfirmTwoFactorResult = Session &
  AuthTokens & { recovery_codes: string[] }

export type VerifyTwoFactorChallengeResult = Session & AuthTokens

// Domain types — mirrors the web's `_lib/Types/*.types.ts` and the backend's
// `Server/Src/Modules/**/*.types.ts`. DECIMAL/NUMERIC columns come back from
// Postgres as strings, not numbers.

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
  client_id: string | null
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
}

// `health` is server-computed, never a stored column — only present on the
// response of GET /project and GET /project/:id, not on a bare Project row.
export type ProjectWithHealth = Project & { health: ProjectHealth }

// GET /project/:id/compute-history — `ts` is a Unix timestamp in seconds.
export type ComputeHistoryPoint = {
  ts: number
  cpu_usage: number | null
  memory_usage_gb: number | null
}

export type TaskStatus = "todo" | "in_progress" | "blocked" | "done"
export type TaskPriority = "low" | "medium" | "high"

export type Task = {
  id: string
  project_id: string
  assignee_id: string
  title: string
  status: TaskStatus
  priority: TaskPriority
  due_date: string | null
  created_at: string
  updated_at: string | null
}

export type InvoiceStatus = "draft" | "sent" | "paid" | "overdue" | "void"

export type Invoice = {
  id: string
  invoice_number: string
  amount: string
  currency: string
  status: InvoiceStatus
}

export type Client = {
  id: string
  company_name: string
  contact_name: string
  email: string
  phone_number: string | null
  is_active: boolean
  created_at: string
  updated_at: string | null
}

export type BillingType = "revenue" | "expenditure"

export type Billing = {
  id: string
  type: BillingType
  amount: string
  currency: string
  entry_date: string
}

export type ExchangeRate = {
  base_currency: string
  target_currency: string
  rate: string
}

export type ProposalStatus = "draft" | "sent" | "accepted" | "rejected"

export type Proposal = {
  id: string
  proposal_number: string
  client_id: string
  project_id: string | null
  title: string
  description: string | null
  scope_of_work: Record<string, unknown> | null
  investment: Record<string, unknown> | null
  value: string | null
  currency: string | null
  valid_until: string | null
  status: ProposalStatus
  document_url: string | null
  created_at: string
  updated_at: string | null
}

export type MaintenanceStatus = "active" | "completed"

export type MaintenanceRecord = {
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
}

export type MaintenanceDocument = {
  id: string
  maintenance_id: string
  title: string
  category: string | null
  document_url: string
  amount: string | null
  currency: string | null
  document_date: string | null
  description: string | null
  created_at: string
  updated_at: string | null
}

export type StaffMember = {
  id: string
  email: string
  first_name: string
  last_name: string
  job_title: string | null
  is_active: boolean
  roles: string[]
}
