export type MaintenanceDocument = {
  id: string;
  maintenance_id: string;
  title: string;
  category: string | null;
  document_url: string;
  amount: number | null;
  currency: string | null;
  document_date: string | null;
  description: string | null;
  created_at: string;
  updated_at: string | null;
};

export type createMaintenanceDocumentDTO = Pick<
  MaintenanceDocument,
  "maintenance_id" | "title" | "document_url"
> &
  Partial<
    Pick<
      MaintenanceDocument,
      "category" | "amount" | "currency" | "document_date" | "description"
    >
  >;
export type updateMaintenanceDocumentDTO = Partial<
  Omit<createMaintenanceDocumentDTO, "maintenance_id">
>;

export type MaintenanceDocumentFilters = {
  maintenance_id?: string;
};

export interface MaintenanceDocumentRepository {
  createDocument: (
    details: createMaintenanceDocumentDTO,
  ) => Promise<MaintenanceDocument>;
  editDocument: (
    documentId: string,
    details: updateMaintenanceDocumentDTO,
  ) => Promise<MaintenanceDocument>;
  getDocument: (documentId: string) => Promise<MaintenanceDocument | null>;
  getDocuments: (
    filters?: MaintenanceDocumentFilters,
  ) => Promise<MaintenanceDocument[]>;
  deleteDocument: (documentId: string) => Promise<void>;
}

export interface MaintenanceDocumentService {
  createDocument: (
    details: createMaintenanceDocumentDTO,
    actingUserId: string,
  ) => Promise<MaintenanceDocument>;
  editDocument: (
    documentId: string,
    details: updateMaintenanceDocumentDTO,
    actingUserId: string,
  ) => Promise<MaintenanceDocument>;
  getDocument: (documentId: string) => Promise<MaintenanceDocument>;
  getDocuments: (
    filters?: MaintenanceDocumentFilters,
  ) => Promise<MaintenanceDocument[]>;
  deleteDocument: (documentId: string, actingUserId: string) => Promise<void>;
}
