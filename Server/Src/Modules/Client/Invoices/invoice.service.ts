import { recordAudit } from "../../Audit/audit.instance";
import { ServiceError } from "../../../Utilities/Http";
import {
  Invoice,
  InvoiceFilters,
  InvoiceRepository,
  InvoiceService,
  createInvoiceDTO,
  updateInvoiceDTO,
} from "./invoice.types";

// Payment has no dedicated instance file (it's only ever constructed in
// Dto.ts), so this is imported from there directly — used only inside a
// method body below, never at module init, so the circular reference
// (Dto.ts pulls in invoice.instance.ts, which imports this file) resolves
// fine by the time it's actually called, the same way payment.service.ts
// already imports invoiceRepo the other direction.
import { paymentRepo } from "../../../Data Objects/Dto";

const requiredCreateFields: (keyof createInvoiceDTO)[] = [
  "client_id",
  "amount",
  "currency",
];

const editableFields: (keyof createInvoiceDTO)[] = [
  "client_id",
  "project_id",
  "amount",
  "currency",
  "status",
  "payment_url",
  "document_url",
  "issued_date",
  "due_date",
  "description",
];

function isForeignKeyViolation(error: unknown): boolean {
  return (
    typeof error == "object" && error != null && (error as any).code == "23503"
  );
}

export class InvoiceServ implements InvoiceService {
  constructor(private repo: InvoiceRepository) {}

  async createInvoice(
    details: createInvoiceDTO,
    actingUserId: string,
  ): Promise<Invoice> {
    try {
      if (!details) throw new ServiceError("Invoice details must be provided", 400);

      for (let key of requiredCreateFields) {
        const value = details[key];

        if (value == null || value == undefined)
          throw new ServiceError(`${key} has an invalid value`, 400);
      }

      const newInvoice = await this.repo.createInvoice(details);

      await recordAudit({
        entity_type: "invoice",
        entity_id: newInvoice.id,
        action: "create",
        user_id: actingUserId,
        new_values: newInvoice,
      });

      return newInvoice;
    } catch (error) {
      if (isForeignKeyViolation(error))
        throw new ServiceError(
          "client_id, project_id, or currency does not reference a real record",
          400,
        );

      throw error;
    }
  }

  async editInvoice(
    invoiceId: string,
    details: updateInvoiceDTO,
    actingUserId: string,
  ): Promise<Invoice> {
    try {
      if (!invoiceId || !details)
        throw new ServiceError("Invoice id and new invoice details must be provided", 400);

      let filteredDetails: Record<string, any> = {};

      for (let key of editableFields) {
        const value = details[key];

        if (value == undefined || value == null) continue;

        filteredDetails[key] = value;
      }

      if (Object.keys(filteredDetails).length <= 0)
        return await this.getInvoice(invoiceId);

      const currentInvoice = await this.repo.getInvoice(invoiceId);

      if (!currentInvoice) throw new ServiceError("Invoice not found", 404);

      // A pending payment already has this invoice's amount baked into a
      // live Paystack transaction — changing amount/currency underneath it
      // would silently desync what the client is about to pay from what
      // the invoice now says. Once the payment resolves (success/failed/
      // abandoned) it's no longer live, so editing is safe again.
      const amountChanging =
          "amount" in filteredDetails &&
          String(filteredDetails.amount) != String(currentInvoice.amount),
        currencyChanging =
          "currency" in filteredDetails &&
          filteredDetails.currency != currentInvoice.currency;

      if (amountChanging || currencyChanging) {
        const pendingPayments = await paymentRepo.getPayments({
          invoice_id: invoiceId,
          status: "pending",
        });

        if (pendingPayments.length > 0)
          throw new ServiceError(
            "Cannot change amount or currency while a payment is pending for this invoice — verify or wait for it to resolve first",
            409,
          );
      }

      const updatedInvoice = await this.repo.editInvoice(
        invoiceId,
        filteredDetails as updateInvoiceDTO,
      );

      await recordAudit({
        entity_type: "invoice",
        entity_id: invoiceId,
        action: "update",
        user_id: actingUserId,
        old_values: currentInvoice,
        new_values: filteredDetails,
      });

      return updatedInvoice;
    } catch (error) {
      if (isForeignKeyViolation(error))
        throw new ServiceError(
          "client_id, project_id, or currency does not reference a real record",
          400,
        );

      throw error;
    }
  }

  async getInvoice(invoiceId: string): Promise<Invoice> {
    try {
      if (!invoiceId) throw new ServiceError("Invoice id must be provided", 400);

      const invoice = await this.repo.getInvoice(invoiceId);

      if (!invoice) throw new ServiceError("Invoice not found", 404);

      return invoice;
    } catch (error) {
      throw error;
    }
  }

  async getInvoices(filters?: InvoiceFilters): Promise<Invoice[]> {
    try {
      return await this.repo.getInvoices(filters);
    } catch (error) {
      throw error;
    }
  }

  async deleteInvoice(invoiceId: string, actingUserId: string): Promise<void> {
    try {
      if (!invoiceId) throw new ServiceError("Invoice id must be provided", 400);

      const currentInvoice = await this.repo.getInvoice(invoiceId);

      if (!currentInvoice) throw new ServiceError("Invoice not found", 404);

      await this.repo.deleteInvoice(invoiceId);

      await recordAudit({
        entity_type: "invoice",
        entity_id: invoiceId,
        action: "delete",
        user_id: actingUserId,
        old_values: currentInvoice,
      });
    } catch (error) {
      throw error;
    }
  }
}
