import { recordAudit } from "../../../Audit/audit.instance";
import { ServiceError } from "../../../../Utilities/Http";
import {
  Maintenance,
  MaintenanceFilters,
  MaintenanceRepository,
  MaintenanceService,
  createMaintenanceDTO,
  updateMaintenanceDTO,
} from "./maintenance.types";

const requiredCreateFields: (keyof createMaintenanceDTO)[] = [
  "client_id",
  "title",
  "period_start",
  "period_end",
];

const editableFields: (keyof createMaintenanceDTO)[] = [
  "client_id",
  "project_id",
  "title",
  "period_start",
  "period_end",
  "status",
  "description",
];

function isForeignKeyViolation(error: unknown): boolean {
  return (
    typeof error == "object" && error != null && (error as any).code == "23503"
  );
}

export class MaintenanceServ implements MaintenanceService {
  constructor(private repo: MaintenanceRepository) {}

  async createMaintenance(
    details: createMaintenanceDTO,
    actingUserId: string,
  ): Promise<Maintenance> {
    try {
      if (!details)
        throw new ServiceError("Maintenance details must be provided", 400);

      for (let key of requiredCreateFields) {
        const value = details[key];

        if (value == null || value == undefined)
          throw new ServiceError(`${key} has an invalid value`, 400);
      }

      const newMaintenance = await this.repo.createMaintenance(details);

      await recordAudit({
        entity_type: "maintenance",
        entity_id: newMaintenance.id,
        action: "create",
        user_id: actingUserId,
        new_values: newMaintenance,
      });

      return newMaintenance;
    } catch (error) {
      if (isForeignKeyViolation(error))
        throw new ServiceError(
          "client_id or project_id does not reference a real record",
          400,
        );

      throw error;
    }
  }

  async editMaintenance(
    maintenanceId: string,
    details: updateMaintenanceDTO,
    actingUserId: string,
  ): Promise<Maintenance> {
    try {
      if (!maintenanceId || !details)
        throw new ServiceError(
          "Maintenance id and new maintenance details must be provided",
          400,
        );

      let filteredDetails: Record<string, any> = {};

      for (let key of editableFields) {
        const value = details[key];

        if (value == undefined || value == null) continue;

        filteredDetails[key] = value;
      }

      if (Object.keys(filteredDetails).length <= 0)
        return await this.getMaintenance(maintenanceId);

      const currentMaintenance = await this.repo.getMaintenance(maintenanceId);

      if (!currentMaintenance)
        throw new ServiceError("Maintenance period not found", 404);

      const updatedMaintenance = await this.repo.editMaintenance(
        maintenanceId,
        filteredDetails as updateMaintenanceDTO,
      );

      await recordAudit({
        entity_type: "maintenance",
        entity_id: maintenanceId,
        action: "update",
        user_id: actingUserId,
        old_values: currentMaintenance,
        new_values: filteredDetails,
      });

      return updatedMaintenance;
    } catch (error) {
      if (isForeignKeyViolation(error))
        throw new ServiceError(
          "client_id or project_id does not reference a real record",
          400,
        );

      throw error;
    }
  }

  async getMaintenance(maintenanceId: string): Promise<Maintenance> {
    try {
      if (!maintenanceId)
        throw new ServiceError("Maintenance id must be provided", 400);

      const maintenance = await this.repo.getMaintenance(maintenanceId);

      if (!maintenance)
        throw new ServiceError("Maintenance period not found", 404);

      return maintenance;
    } catch (error) {
      throw error;
    }
  }

  async getMaintenances(filters?: MaintenanceFilters): Promise<Maintenance[]> {
    try {
      return await this.repo.getMaintenances(filters);
    } catch (error) {
      throw error;
    }
  }

  async deleteMaintenance(
    maintenanceId: string,
    actingUserId: string,
  ): Promise<void> {
    try {
      if (!maintenanceId)
        throw new ServiceError("Maintenance id must be provided", 400);

      const currentMaintenance = await this.repo.getMaintenance(maintenanceId);

      if (!currentMaintenance)
        throw new ServiceError("Maintenance period not found", 404);

      await this.repo.deleteMaintenance(maintenanceId);

      await recordAudit({
        entity_type: "maintenance",
        entity_id: maintenanceId,
        action: "delete",
        user_id: actingUserId,
        old_values: currentMaintenance,
      });
    } catch (error) {
      throw error;
    }
  }
}
