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
  // DECIMAL column comes back from pg as a string, not a number
  value: string | null
  currency: string | null
  valid_until: string | null
  status: ProposalStatus
  document_url: string | null
  created_at: string
  updated_at: string | null
}

export type createProposalDTO = Pick<Proposal, "client_id" | "title"> &
  Partial<
    Pick<
      Proposal,
      | "project_id"
      | "description"
      | "scope_of_work"
      | "investment"
      | "value"
      | "currency"
      | "valid_until"
      | "status"
      | "document_url"
    >
  >
export type updateProposalDTO = Partial<Omit<createProposalDTO, "client_id">>

export type ProposalFilters = {
  client_id?: string
  project_id?: string
  status?: ProposalStatus
}
