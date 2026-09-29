export type PaymentStatus = "pending" | "success" | "failed" | "abandoned"

export type Payment = {
  id: string
  reference: string
  client_id: string
  invoice_id: string | null
  // DECIMAL column comes back from pg as a string, not a number
  amount: string
  currency: string
  status: PaymentStatus
  authorization_url: string | null
  channel: string | null
  gateway_response: string | null
  paid_at: string | null
  metadata: Record<string, unknown> | null
  created_at: string
  updated_at: string | null
}

export type initializePaymentDTO = {
  invoice_id?: string
  client_id?: string
  amount?: number
  currency?: string
  email?: string
  metadata?: Record<string, unknown>
}

export type PaymentFilters = {
  client_id?: string
  invoice_id?: string
  status?: PaymentStatus
}

export type InitializePaymentResult = {
  payment: Payment
  email_sent: boolean
}
