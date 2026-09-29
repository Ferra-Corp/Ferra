export type BillingType = "revenue" | "expenditure"
export type BillingRecurrence = "one_off" | "recurring"

export type Billing = {
  id: string
  type: BillingType
  recurrence: BillingRecurrence
  // DECIMAL column comes back from pg as a string, not a number
  amount: string
  currency: string
  project_id: string
  client_id: string | null
  entry_date: string
  created_at: string
  updated_at: string
}

export type createBillingDTO = Pick<
  Billing,
  "type" | "recurrence" | "amount" | "currency" | "project_id" | "entry_date"
> &
  Partial<Pick<Billing, "client_id">>
export type updateBillingDTO = Partial<createBillingDTO>
