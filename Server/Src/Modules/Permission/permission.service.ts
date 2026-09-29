import { recordAudit } from "../Audit/audit.instance";
import { ServiceError } from "../../Utilities/Http";
import {
  Permission,
  PermissionRepository,
  PermissionService,
  createPermissionDTO,
  updatePermissionDTO,
} from "./permission.types";

const requiredCreateFields: (keyof createPermissionDTO)[] = [
  "name",
  "description",
];

function isUniqueViolation(error: unknown): boolean {
  return (
    typeof error == "object" && error != null && (error as any).code == "23505"
  );
}

export class PermissionServ implements PermissionService {
  constructor(private repo: PermissionRepository) {}

  async createPermission(
    details: createPermissionDTO,
    actingUserId: string,
  ): Promise<Permission> {
    try {
      if (!details)
        throw new ServiceError("Permission details must be provided", 400);

      for (let key of requiredCreateFields) {
        const value = details[key];

        if (value == null || value == undefined)
          throw new ServiceError(`${key} has an invalid value`, 400);
      }

      const newPermission = await this.repo.createPermission(details);

      await recordAudit({
        entity_type: "permission",
        entity_id: newPermission.id,
        action: "create",
        user_id: actingUserId,
        new_values: newPermission,
      });

      return newPermission;
    } catch (error) {
      if (isUniqueViolation(error))
        throw new ServiceError(
          "A permission with this name already exists",
          409,
        );

      throw error;
    }
  }

  async editPermission(
    permissionId: string,
    details: updatePermissionDTO,
    actingUserId: string,
  ): Promise<Permission> {
    try {
      if (!permissionId || !details)
        throw new ServiceError(
          "Permission id and new permission details must be provided",
          400,
        );

      let filteredDetails: Record<string, any> = {};

      for (let key of requiredCreateFields) {
        const value = details[key];

        if (value == undefined || value == null) continue;

        filteredDetails[key] = value;
      }

      if (Object.keys(filteredDetails).length <= 0)
        return await this.getPermission(permissionId);

      const currentPermission = await this.repo.getPermission(permissionId);

      if (!currentPermission)
        throw new ServiceError("Permission not found", 404);

      const updatedPermission = await this.repo.editPermission(
        permissionId,
        filteredDetails as updatePermissionDTO,
      );

      await recordAudit({
        entity_type: "permission",
        entity_id: permissionId,
        action: "update",
        user_id: actingUserId,
        old_values: currentPermission,
        new_values: filteredDetails,
      });

      return updatedPermission;
    } catch (error) {
      if (isUniqueViolation(error))
        throw new ServiceError(
          "A permission with this name already exists",
          409,
        );

      throw error;
    }
  }

  async getPermission(permissionId: string): Promise<Permission> {
    try {
      if (!permissionId) throw new ServiceError("Permission id must be provided", 400);

      const permission = await this.repo.getPermission(permissionId);

      if (!permission) throw new ServiceError("Permission not found", 404);

      return permission;
    } catch (error) {
      throw error;
    }
  }

  async getPermissions(): Promise<Permission[]> {
    try {
      return await this.repo.getPermissions();
    } catch (error) {
      throw error;
    }
  }

  async deletePermission(
    permissionId: string,
    actingUserId: string,
  ): Promise<void> {
    try {
      if (!permissionId) throw new ServiceError("Permission id must be provided", 400);

      const currentPermission = await this.repo.getPermission(permissionId);

      if (!currentPermission)
        throw new ServiceError("Permission not found", 404);

      await this.repo.deletePermission(permissionId);

      await recordAudit({
        entity_type: "permission",
        entity_id: permissionId,
        action: "delete",
        user_id: actingUserId,
        old_values: currentPermission,
      });
    } catch (error) {
      throw error;
    }
  }
}
