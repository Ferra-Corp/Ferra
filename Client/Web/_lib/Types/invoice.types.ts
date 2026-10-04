export type InvoiceStatus = "draft" | "sent" | "paid" | "overdue" | "void"

export type Invoice = {
  id: string
  invoice_number: string
  client_id: string
  project_id: string | null
  // DECIMAL column comes back from pg as a string, not a number
  amount: string
  currency: string
  status: InvoiceStatus
  payment_url: string | null
  document_url: string | null
  issued_date: string | null
  due_date: string | null
  description: string | null
  created_at: string
  updated_at: string | null
}

export type createInvoiceDTO = Pick<
  Invoice,
  "client_id" | "amount" | "currency"
> &
  Partial<
    Pick<
      Invoice,
      | "project_id"
      | "status"
      | "payment_url"
      | "document_url"
      | "issued_date"
      | "due_date"
      | "description"
    >
  >
export type updateInvoiceDTO = Partial<createInvoiceDTO>

export type InvoiceFilters = {
  client_id?: string
  project_id?: string
  status?: InvoiceStatus
}
