export type BillingType = "revenue" | "expenditure";
export type BillingRecurrence = "one_off" | "recurring";

export type Billing = {
  id: string;
  type: BillingType;
  recurrence: BillingRecurrence;
  amount: number;
  currency: string;
  project_id: string;
  client_id: string | null;
  entry_date: string;
  created_at: string;
  updated_at: string;
};

export type createBillingDTO = Pick<
  Billing,
  "type" | "recurrence" | "amount" | "currency" | "project_id" | "entry_date"
> &
  Partial<Pick<Billing, "client_id">>;
export type updateBillingDTO = Partial<createBillingDTO>;

export interface BillingRepository {
  createBilling: (billingDetails: createBillingDTO) => Promise<Billing>;
  editBilling: (
    billingId: string,
    details: updateBillingDTO,
  ) => Promise<Billing>;
  getBilling: (billingId: string) => Promise<Billing | null>;
  getBillings: () => Promise<Billing[]>;
  deleteBilling: (billingId: string) => Promise<void>;
}

export interface BillingService {
  createBilling: (
    billingDetails: createBillingDTO,
    actingUserId: string,
  ) => Promise<Billing>;
  editBilling: (
    billingId: string,
    details: updateBillingDTO,
    actingUserId: string,
  ) => Promise<Billing>;
  getBilling: (billingId: string) => Promise<Billing>;
  getBillings: () => Promise<Billing[]>;
  deleteBilling: (billingId: string, actingUserId: string) => Promise<void>;
}
