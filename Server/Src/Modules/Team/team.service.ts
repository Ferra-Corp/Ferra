import { recordAudit } from "../Audit/audit.instance";
import { ServiceError } from "../../Utilities/Http";
import {
  TeamMember,
  TeamMemberFilters,
  TeamRepository,
  TeamService,
  createTeamMemberDTO,
  updateTeamMemberDTO,
} from "./team.types";

const requiredCreateFields: (keyof createTeamMemberDTO)[] = [
  "full_name",
  "job_title",
];

const editableFields: (keyof createTeamMemberDTO)[] = [
  "user_id",
  "full_name",
  "job_title",
  "bio",
  "photo_url",
  "linkedin_url",
  "display_order",
  "is_published",
];

export class TeamServ implements TeamService {
  constructor(private repo: TeamRepository) {}

  async createTeamMember(
    details: createTeamMemberDTO,
    actingUserId: string,
  ): Promise<TeamMember> {
    try {
      if (!details)
        throw new ServiceError("Team member details must be provided", 400);

      for (let key of requiredCreateFields) {
        const value = details[key];

        if (value == null || value == undefined)
          throw new ServiceError(`${key} has an invalid value`, 400);
      }

      const newTeamMember = await this.repo.createTeamMember(details);

      await recordAudit({
        entity_type: "team_member",
        entity_id: newTeamMember.id,
        action: "create",
        user_id: actingUserId,
        new_values: newTeamMember,
      });

      return newTeamMember;
    } catch (error) {
      throw error;
    }
  }

  async editTeamMember(
    teamMemberId: string,
    details: updateTeamMemberDTO,
    actingUserId: string,
  ): Promise<TeamMember> {
    try {
      if (!teamMemberId || !details)
        throw new ServiceError(
          "Team member id and new details must be provided",
          400,
        );

      let filteredDetails: Record<string, any> = {};

      for (let key of editableFields) {
        const value = details[key];

        if (value == undefined || value == null) continue;

        filteredDetails[key] = value;
      }

      if (Object.keys(filteredDetails).length <= 0)
        return await this.getTeamMember(teamMemberId);

      const currentTeamMember = await this.repo.getTeamMember(teamMemberId);

      if (!currentTeamMember)
        throw new ServiceError("Team member not found", 404);

      const updatedTeamMember = await this.repo.editTeamMember(
        teamMemberId,
        filteredDetails as updateTeamMemberDTO,
      );

      await recordAudit({
        entity_type: "team_member",
        entity_id: teamMemberId,
        action: "update",
        user_id: actingUserId,
        old_values: currentTeamMember,
        new_values: filteredDetails,
      });

      return updatedTeamMember;
    } catch (error) {
      throw error;
    }
  }

  async getTeamMember(teamMemberId: string): Promise<TeamMember> {
    try {
      if (!teamMemberId)
        throw new ServiceError("Team member id must be provided", 400);

      const teamMember = await this.repo.getTeamMember(teamMemberId);

      if (!teamMember) throw new ServiceError("Team member not found", 404);

      return teamMember;
    } catch (error) {
      throw error;
    }
  }

  async getTeamMembers(filters?: TeamMemberFilters): Promise<TeamMember[]> {
    try {
      return await this.repo.getTeamMembers(filters);
    } catch (error) {
      throw error;
    }
  }

  async deleteTeamMember(
    teamMemberId: string,
    actingUserId: string,
  ): Promise<void> {
    try {
      if (!teamMemberId)
        throw new ServiceError("Team member id must be provided", 400);

      const currentTeamMember = await this.repo.getTeamMember(teamMemberId);

      if (!currentTeamMember)
        throw new ServiceError("Team member not found", 404);

      await this.repo.deleteTeamMember(teamMemberId);

      await recordAudit({
        entity_type: "team_member",
        entity_id: teamMemberId,
        action: "delete",
        user_id: actingUserId,
        old_values: currentTeamMember,
      });
    } catch (error) {
      throw error;
    }
  }
}
