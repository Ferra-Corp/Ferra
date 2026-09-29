export type PaymentStatus = "pending" | "success" | "failed" | "abandoned";

export type Payment = {
  id: string;
  reference: string;
  client_id: string;
  invoice_id: string | null;
  amount: number;
  currency: string;
  status: PaymentStatus;
  authorization_url: string | null;
  channel: string | null;
  gateway_response: string | null;
  paid_at: string | null;
  metadata: Record<string, unknown> | null;
  created_at: string;
  updated_at: string | null;
};

export type initializePaymentDTO = {
  invoice_id?: string;
  client_id?: string;
  amount?: number;
  currency?: string;
  email?: string;
  metadata?: Record<string, unknown>;
};

export type updatePaymentStatusDTO = {
  status: PaymentStatus;
  channel?: string | null;
  gateway_response?: string | null;
  paid_at?: string | null;
};

export type PaymentFilters = {
  client_id?: string;
  invoice_id?: string;
  status?: PaymentStatus;
};

export type InitializePaymentResult = {
  payment: Payment;
  email_sent: boolean;
};

export type PaymentActor = {
  id: string | null;
  type: "staff" | "client" | "system";
};

export interface PaymentRepository {
  createPayment: (details: {
    reference: string;
    client_id: string;
    invoice_id: string | null;
    amount: number;
    currency: string;
    authorization_url: string;
    metadata: Record<string, unknown> | null;
  }) => Promise<Payment>;
  getPayment: (paymentId: string) => Promise<Payment | null>;
  getPaymentByReference: (reference: string) => Promise<Payment | null>;
  getPayments: (filters?: PaymentFilters) => Promise<Payment[]>;
  updatePaymentStatus: (
    reference: string,
    details: updatePaymentStatusDTO,
  ) => Promise<Payment>;
  getStuckPendingPayments: (
    olderThanMinutes: number,
    limit: number,
  ) => Promise<Payment[]>;
}

export interface PaymentService {
  initializePayment: (
    dto: initializePaymentDTO,
    actingUserId: string,
  ) => Promise<InitializePaymentResult>;
  verifyPayment: (reference: string, actor?: PaymentActor) => Promise<Payment>;
  getPayment: (paymentId: string) => Promise<Payment>;
  getPaymentByReference: (reference: string) => Promise<Payment>;
  getPayments: (filters?: PaymentFilters) => Promise<Payment[]>;
}
