export type MaintenanceDocument = {
  id: string
  maintenance_id: string
  title: string
  category: string | null
  document_url: string
  // DECIMAL column comes back from pg as a string, not a number
  amount: string | null
  currency: string | null
  document_date: string | null
  description: string | null
  created_at: string
  updated_at: string | null
}

export type createMaintenanceDocumentDTO = Pick<
  MaintenanceDocument,
  "maintenance_id" | "title" | "document_url"
> &
  Partial<
    Pick<
      MaintenanceDocument,
      "category" | "amount" | "currency" | "document_date" | "description"
    >
  >
export type updateMaintenanceDocumentDTO = Partial<
  Omit<createMaintenanceDocumentDTO, "maintenance_id">
>

export type MaintenanceDocumentFilters = {
  maintenance_id?: string
}
