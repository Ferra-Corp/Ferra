import { recordAudit } from "../Audit/audit.instance";
import { ServiceError } from "../../Utilities/Http";
import {
  Staff,
  StaffFilters,
  StaffRepository,
  StaffService,
  StaffWithRoles,
  updateStaffDTO,
} from "./user.types";

const editableFields: (keyof updateStaffDTO)[] = [
  "first_name",
  "last_name",
  "email",
  "job_title",
];

function isUniqueViolation(error: unknown): boolean {
  return (
    typeof error == "object" && error != null && (error as any).code == "23505"
  );
}

async function attachRoles(
  repo: StaffRepository,
  staff: Staff,
): Promise<StaffWithRoles> {
  const roles = await repo.getStaffRoles(staff.id);

  return { ...staff, roles };
}

export class StaffServ implements StaffService {
  constructor(private repo: StaffRepository) {}

  async getStaff(staffId: string): Promise<StaffWithRoles> {
    try {
      if (!staffId) throw new ServiceError("Staff id must be provided", 400);

      const staff = await this.repo.getStaff(staffId);

      if (!staff) throw new ServiceError("Staff member not found", 404);

      return await attachRoles(this.repo, staff);
    } catch (error) {
      throw error;
    }
  }

  async getStaffs(filters?: StaffFilters): Promise<StaffWithRoles[]> {
    try {
      const staffs = await this.repo.getStaffs(filters);

      return await Promise.all(
        staffs.map((staff) => attachRoles(this.repo, staff)),
      );
    } catch (error) {
      throw error;
    }
  }

  async editStaff(
    staffId: string,
    details: updateStaffDTO,
    actingUserId: string,
  ): Promise<StaffWithRoles> {
    try {
      if (!staffId || !details)
        throw new ServiceError("Staff id and new staff details must be provided", 400);

      let filteredDetails: Record<string, any> = {};

      for (let key of editableFields) {
        const value = details[key];

        if (value == undefined || value == null) continue;

        filteredDetails[key] = value;
      }

      if (Object.keys(filteredDetails).length <= 0)
        return await this.getStaff(staffId);

      const current = await this.repo.getStaff(staffId);

      if (!current) throw new ServiceError("Staff member not found", 404);

      const updated = await this.repo.editStaff(
        staffId,
        filteredDetails as updateStaffDTO,
      );

      if (
        "job_title" in filteredDetails &&
        filteredDetails.job_title != current.job_title
      )
        await recordAudit({
          entity_type: "staff",
          entity_id: staffId,
          action: "job_title_change",
          user_id: actingUserId,
          old_values: { job_title: current.job_title },
          new_values: { job_title: filteredDetails.job_title },
        });

      return await attachRoles(this.repo, updated);
    } catch (error) {
      if (isUniqueViolation(error))
        throw new ServiceError("Email already in use", 409);

      throw error;
    }
  }

  async deactivateStaff(
    staffId: string,
    actingUserId: string,
  ): Promise<StaffWithRoles> {
    try {
      if (!staffId) throw new ServiceError("Staff id must be provided", 400);

      const current = await this.repo.getStaff(staffId);

      if (!current) throw new ServiceError("Staff member not found", 404);

      const updated = await this.repo.deactivateStaff(staffId);

      await recordAudit({
        entity_type: "staff",
        entity_id: staffId,
        action: "deactivate",
        user_id: actingUserId,
      });

      return await attachRoles(this.repo, updated);
    } catch (error) {
      throw error;
    }
  }

  async activateStaff(
    staffId: string,
    actingUserId: string,
  ): Promise<StaffWithRoles> {
    try {
      if (!staffId) throw new ServiceError("Staff id must be provided", 400);

      const current = await this.repo.getStaff(staffId);

      if (!current) throw new ServiceError("Staff member not found", 404);

      const updated = await this.repo.activateStaff(staffId);

      await recordAudit({
        entity_type: "staff",
        entity_id: staffId,
        action: "activate",
        user_id: actingUserId,
      });

      return await attachRoles(this.repo, updated);
    } catch (error) {
      throw error;
    }
  }

  async deleteStaff(staffId: string, actingUserId: string): Promise<void> {
    try {
      if (!staffId) throw new ServiceError("Staff id must be provided", 400);

      const current = await this.repo.getStaff(staffId);

      if (!current) throw new ServiceError("Staff member not found", 404);

      await this.repo.deleteStaff(staffId);

      await recordAudit({
        entity_type: "staff",
        entity_id: staffId,
        action: "delete",
        user_id: actingUserId,
      });
    } catch (error) {
      throw error;
    }
  }
}
