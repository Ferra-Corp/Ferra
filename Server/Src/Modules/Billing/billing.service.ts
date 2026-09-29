import { Database } from "../../Config/Database";
import { recordAudit } from "../Audit/audit.instance";
import { ServiceError } from "../../Utilities/Http";
import { emitProjectHealth } from "../../Utilities/Socket";
import { buildProjectHealthPayload } from "../Project/project.health";
import {
  Billing,
  BillingRepository,
  BillingService,
  createBillingDTO,
  updateBillingDTO,
} from "./billing.types";

const requiredCreateFields: (keyof createBillingDTO)[] = [
  "amount",
  "currency",
  "entry_date",
  "project_id",
  "recurrence",
  "type",
];

const editableFields: (keyof createBillingDTO)[] = [
  ...requiredCreateFields,
  "client_id",
];

async function broadcastProjectHealth(
  db: Database,
  projectId: string | null | undefined,
): Promise<void> {
  if (!projectId) return;

  const payload = await buildProjectHealthPayload(db, projectId);

  if (payload) emitProjectHealth(payload);
}

export class BillingServ implements BillingService {
  constructor(
    private repo: BillingRepository,
    private db: Database,
  ) {}

  async createBilling(
    billingDetails: createBillingDTO,
    actingUserId: string,
  ): Promise<Billing> {
    try {
      if (!billingDetails) throw new ServiceError("Billing details must be provided", 400);

      for (let key of requiredCreateFields) {
        const value = billingDetails[key];

        if (value == null || value == undefined)
          throw new ServiceError(`${key} has an invalid value`, 400);
      }

      const newBillingRecord = await this.repo.createBilling(billingDetails);

      await broadcastProjectHealth(this.db, newBillingRecord.project_id);

      await recordAudit({
        entity_type: "billing",
        entity_id: newBillingRecord.id,
        action: "create",
        user_id: actingUserId,
        new_values: newBillingRecord,
      });

      return newBillingRecord;
    } catch (error) {
      throw error;
    }
  }

  async editBilling(
    billingId: string,
    details: updateBillingDTO,
    actingUserId: string,
  ): Promise<Billing> {
    try {
      if (!billingId || !details)
        throw new ServiceError("Billing id and new billing details must be provided", 400);

      let filteredDetails: Record<string, any> = {};

      for (let key of editableFields) {
        const value = details[key];

        if (value == undefined || value == null) continue;

        filteredDetails[key] = value;
      }

      if (Object.keys(filteredDetails).length <= 0)
        return await this.getBilling(billingId);

      const currentBillingRecord = await this.repo.getBilling(billingId);

      if (!currentBillingRecord)
        throw new ServiceError("Billing record not found", 404);

      const patchedBillingRecord = await this.repo.editBilling(
        billingId,
        filteredDetails as updateBillingDTO,
      );

      await broadcastProjectHealth(this.db, patchedBillingRecord.project_id);

      await recordAudit({
        entity_type: "billing",
        entity_id: billingId,
        action: "update",
        user_id: actingUserId,
        old_values: currentBillingRecord,
        new_values: filteredDetails,
      });

      return patchedBillingRecord;
    } catch (error) {
      throw error;
    }
  }

  async getBilling(billingId: string): Promise<Billing> {
    try {
      if (!billingId) throw new ServiceError("Billing Id must be provided", 400);

      const billingRecord = await this.repo.getBilling(billingId);

      if (!billingRecord)
        throw new ServiceError("Billing record not found", 404);

      return billingRecord;
    } catch (error) {
      throw error;
    }
  }

  async getBillings(): Promise<Billing[]> {
    try {
      return await this.repo.getBillings();
    } catch (error) {
      throw error;
    }
  }

  async deleteBilling(billingId: string, actingUserId: string): Promise<void> {
    try {
      if (!billingId) throw new ServiceError("Billing Id must be provided", 400);

      const billingRecord = await this.repo.getBilling(billingId);

      await this.repo.deleteBilling(billingId);

      if (billingRecord) {
        await broadcastProjectHealth(this.db, billingRecord.project_id);

        await recordAudit({
          entity_type: "billing",
          entity_id: billingId,
          action: "delete",
          user_id: actingUserId,
          old_values: billingRecord,
        });
      }
    } catch (error) {
      throw error;
    }
  }
}
