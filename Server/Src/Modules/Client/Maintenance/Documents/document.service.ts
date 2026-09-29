import { recordAudit } from "../../../Audit/audit.instance";
import { ServiceError } from "../../../../Utilities/Http";
import {
  destroyCloudinaryAsset,
  verifyCloudinaryAsset,
} from "../../../../Utilities/Cloudinary";
import { maintenanceRepo } from "../Definition/maintenance.instance";
import {
  MaintenanceDocument,
  MaintenanceDocumentFilters,
  MaintenanceDocumentRepository,
  MaintenanceDocumentService,
  createMaintenanceDocumentDTO,
  updateMaintenanceDocumentDTO,
} from "./document.types";

const requiredCreateFields: (keyof createMaintenanceDocumentDTO)[] = [
  "maintenance_id",
  "title",
  "document_url",
];

const editableFields: (keyof updateMaintenanceDocumentDTO)[] = [
  "title",
  "category",
  "document_url",
  "amount",
  "currency",
  "document_date",
  "description",
];

export class MaintenanceDocumentServ implements MaintenanceDocumentService {
  constructor(private repo: MaintenanceDocumentRepository) {}

  async createDocument(
    details: createMaintenanceDocumentDTO,
    actingUserId: string,
  ): Promise<MaintenanceDocument> {
    try {
      if (!details)
        throw new ServiceError("Document details must be provided", 400);

      for (let key of requiredCreateFields) {
        const value = details[key];

        if (value == null || value == undefined)
          throw new ServiceError(`${key} has an invalid value`, 400);
      }

      const maintenance = await maintenanceRepo.getMaintenance(
        details.maintenance_id,
      );

      if (!maintenance)
        throw new ServiceError("Maintenance period not found", 404);

      const isValidAsset = await verifyCloudinaryAsset(details.document_url);

      if (!isValidAsset)
        throw new ServiceError(
          "document_url does not reference a valid Cloudinary asset",
          400,
        );

      const newDocument = await this.repo.createDocument(details);

      await recordAudit({
        entity_type: "maintenance_document",
        entity_id: newDocument.id,
        action: "create",
        user_id: actingUserId,
        new_values: newDocument,
      });

      return newDocument;
    } catch (error) {
      throw error;
    }
  }

  async editDocument(
    documentId: string,
    details: updateMaintenanceDocumentDTO,
    actingUserId: string,
  ): Promise<MaintenanceDocument> {
    try {
      if (!documentId || !details)
        throw new ServiceError(
          "Document id and new document details must be provided",
          400,
        );

      let filteredDetails: Record<string, any> = {};

      for (let key of editableFields) {
        const value = details[key];

        if (value == undefined || value == null) continue;

        filteredDetails[key] = value;
      }

      if (Object.keys(filteredDetails).length <= 0)
        return await this.getDocument(documentId);

      if (filteredDetails.document_url) {
        const isValidAsset = await verifyCloudinaryAsset(
          filteredDetails.document_url,
        );

        if (!isValidAsset)
          throw new ServiceError(
            "document_url does not reference a valid Cloudinary asset",
            400,
          );
      }

      const currentDocument = await this.repo.getDocument(documentId);

      if (!currentDocument) throw new ServiceError("Document not found", 404);

      const updatedDocument = await this.repo.editDocument(
        documentId,
        filteredDetails as updateMaintenanceDocumentDTO,
      );

      if (
        filteredDetails.document_url &&
        filteredDetails.document_url != currentDocument.document_url
      )
        await destroyCloudinaryAsset(currentDocument.document_url);

      await recordAudit({
        entity_type: "maintenance_document",
        entity_id: documentId,
        action: "update",
        user_id: actingUserId,
        old_values: currentDocument,
        new_values: filteredDetails,
      });

      return updatedDocument;
    } catch (error) {
      throw error;
    }
  }

  async getDocument(documentId: string): Promise<MaintenanceDocument> {
    try {
      if (!documentId)
        throw new ServiceError("Document id must be provided", 400);

      const document = await this.repo.getDocument(documentId);

      if (!document) throw new ServiceError("Document not found", 404);

      return document;
    } catch (error) {
      throw error;
    }
  }

  async getDocuments(
    filters?: MaintenanceDocumentFilters,
  ): Promise<MaintenanceDocument[]> {
    try {
      return await this.repo.getDocuments(filters);
    } catch (error) {
      throw error;
    }
  }

  async deleteDocument(
    documentId: string,
    actingUserId: string,
  ): Promise<void> {
    try {
      if (!documentId)
        throw new ServiceError("Document id must be provided", 400);

      const currentDocument = await this.repo.getDocument(documentId);

      if (!currentDocument) throw new ServiceError("Document not found", 404);

      await this.repo.deleteDocument(documentId);

      await destroyCloudinaryAsset(currentDocument.document_url);

      await recordAudit({
        entity_type: "maintenance_document",
        entity_id: documentId,
        action: "delete",
        user_id: actingUserId,
        old_values: currentDocument,
      });
    } catch (error) {
      throw error;
    }
  }
}
