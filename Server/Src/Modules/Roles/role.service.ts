import { recordAudit } from "../Audit/audit.instance";
import { ServiceError } from "../../Utilities/Http";
import {
  Role,
  RoleRepository,
  RoleService,
  RoleUser,
  RoleWithPermissions,
  createRoleDTO,
  updateRoleDTO,
} from "./role.types";

const requiredCreateFields: (keyof createRoleDTO)[] = [
  "name",
  "group_name",
  "description",
];

function isUniqueViolation(error: unknown): boolean {
  return (
    typeof error == "object" && error != null && (error as any).code == "23505"
  );
}

async function attachPermissions(
  repo: RoleRepository,
  role: Role,
): Promise<RoleWithPermissions> {
  const permissions = await repo.getRolePermissions(role.id);

  return { ...role, permissions };
}

export class RoleServ implements RoleService {
  constructor(private repo: RoleRepository) {}

  async createRole(
    details: createRoleDTO,
    actingUserId: string,
  ): Promise<RoleWithPermissions> {
    try {
      if (!details) throw new ServiceError("Role details must be provided", 400);

      for (let key of requiredCreateFields) {
        const value = details[key];

        if (value == null || value == undefined)
          throw new ServiceError(`${key} has an invalid value`, 400);
      }

      const newRole = await this.repo.createRole(details);

      await recordAudit({
        entity_type: "role",
        entity_id: newRole.id,
        action: "create",
        user_id: actingUserId,
        new_values: details,
      });

      return await attachPermissions(this.repo, newRole);
    } catch (error) {
      if (isUniqueViolation(error))
        throw new ServiceError("A role with this name already exists", 409);

      throw error;
    }
  }

  async editRole(
    roleId: string,
    details: updateRoleDTO,
    actingUserId: string,
  ): Promise<RoleWithPermissions> {
    try {
      if (!roleId || !details)
        throw new ServiceError("Role id and new role details must be provided", 400);

      let filteredDetails: Record<string, any> = {};

      for (let key of requiredCreateFields) {
        const value = details[key];

        if (value == undefined || value == null) continue;

        filteredDetails[key] = value;
      }

      if (Object.keys(filteredDetails).length <= 0)
        return await this.getRole(roleId);

      const currentRole = await this.repo.getRole(roleId);

      const updatedRole = await this.repo.editRole(
        roleId,
        filteredDetails as updateRoleDTO,
      );

      await recordAudit({
        entity_type: "role",
        entity_id: roleId,
        action: "update",
        user_id: actingUserId,
        old_values: currentRole ?? undefined,
        new_values: filteredDetails,
      });

      return await attachPermissions(this.repo, updatedRole);
    } catch (error) {
      if (isUniqueViolation(error))
        throw new ServiceError("A role with this name already exists", 409);

      throw error;
    }
  }

  async getRole(roleId: string): Promise<RoleWithPermissions> {
    try {
      if (!roleId) throw new ServiceError("Role id must be provided", 400);

      const role = await this.repo.getRole(roleId);

      if (!role) throw new ServiceError("Role not found", 404);

      return await attachPermissions(this.repo, role);
    } catch (error) {
      throw error;
    }
  }

  async getRoles(): Promise<RoleWithPermissions[]> {
    try {
      const roles = await this.repo.getRoles();

      return await Promise.all(
        roles.map((role) => attachPermissions(this.repo, role)),
      );
    } catch (error) {
      throw error;
    }
  }

  async deleteRole(roleId: string, actingUserId: string): Promise<void> {
    try {
      if (!roleId) throw new ServiceError("Role id must be provided", 400);

      const role = await this.repo.getRole(roleId);

      if (!role) throw new ServiceError("Role not found", 404);

      const inUse = await this.repo.roleInUse(roleId);

      if (inUse)
        throw new ServiceError(
          "Cannot delete a role that is still assigned to users",
          409,
        );

      await this.repo.deleteRole(roleId);

      await recordAudit({
        entity_type: "role",
        entity_id: roleId,
        action: "delete",
        user_id: actingUserId,
        old_values: role,
      });
    } catch (error) {
      throw error;
    }
  }

  async attachPermission(
    roleId: string,
    permissionId: string,
    actingUserId: string,
  ): Promise<RoleWithPermissions> {
    try {
      if (!roleId || !permissionId)
        throw new ServiceError("Role id and permission id must be provided", 400);

      const role = await this.repo.getRole(roleId);

      if (!role) throw new ServiceError("Role not found", 404);

      const permissionExists = await this.repo.permissionExists(permissionId);

      if (!permissionExists)
        throw new ServiceError("Permission not found", 404);

      const alreadyAttached = await this.repo.findRolePermission(
        roleId,
        permissionId,
      );

      if (alreadyAttached)
        throw new ServiceError(
          "This permission is already attached to this role",
          409,
        );

      await this.repo.attachPermission(roleId, permissionId);

      await recordAudit({
        entity_type: "role",
        entity_id: roleId,
        action: "attach_permission",
        user_id: actingUserId,
        new_values: { permission_id: permissionId },
      });

      return await attachPermissions(this.repo, role);
    } catch (error) {
      throw error;
    }
  }

  async detachPermission(
    roleId: string,
    permissionId: string,
    actingUserId: string,
  ): Promise<RoleWithPermissions> {
    try {
      if (!roleId || !permissionId)
        throw new ServiceError("Role id and permission id must be provided", 400);

      const role = await this.repo.getRole(roleId);

      if (!role) throw new ServiceError("Role not found", 404);

      await this.repo.detachPermission(roleId, permissionId);

      await recordAudit({
        entity_type: "role",
        entity_id: roleId,
        action: "detach_permission",
        user_id: actingUserId,
        old_values: { permission_id: permissionId },
      });

      return await attachPermissions(this.repo, role);
    } catch (error) {
      throw error;
    }
  }

  async getUsersForRole(roleId: string): Promise<RoleUser[]> {
    try {
      if (!roleId) throw new ServiceError("Role id must be provided", 400);

      const role = await this.repo.getRole(roleId);

      if (!role) throw new ServiceError("Role not found", 404);

      return await this.repo.getUsersForRole(roleId);
    } catch (error) {
      throw error;
    }
  }

  async assignUserRole(
    userId: string,
    roleId: string,
    actingUserId: string,
  ): Promise<void> {
    try {
      if (!userId || !roleId)
        throw new ServiceError("User id and role id must be provided", 400);

      const role = await this.repo.getRole(roleId);

      if (!role) throw new ServiceError("Role not found", 404);

      const userExists = await this.repo.userExists(userId);

      if (!userExists) throw new ServiceError("User not found", 404);

      const alreadyAssigned = await this.repo.findUserRole(userId, roleId);

      if (alreadyAssigned)
        throw new ServiceError("This user already has this role", 409);

      await this.repo.assignUserRole(userId, roleId);

      await recordAudit({
        entity_type: "role",
        entity_id: roleId,
        action: "assign_user",
        user_id: actingUserId,
        new_values: { user_id: userId },
      });
    } catch (error) {
      throw error;
    }
  }

  async removeUserRole(
    userId: string,
    roleId: string,
    actingUserId: string,
  ): Promise<void> {
    try {
      if (!userId || !roleId)
        throw new ServiceError("User id and role id must be provided", 400);

      await this.repo.removeUserRole(userId, roleId);

      await recordAudit({
        entity_type: "role",
        entity_id: roleId,
        action: "remove_user",
        user_id: actingUserId,
        old_values: { user_id: userId },
      });
    } catch (error) {
      throw error;
    }
  }
}
