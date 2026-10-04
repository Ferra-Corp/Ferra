import { Database } from "../../Config/Database";
import { recordAudit } from "../Audit/audit.instance";
import { ServiceError } from "../../Utilities/Http";
import { emitProjectHealth } from "../../Utilities/Socket";
import {
  ComputeHistoryPoint,
  fetchRailwayUsageHistory,
} from "../../Utilities/Railway";
import {
  buildProjectHealthPayload,
  computeProjectHealth,
} from "./project.health";
import {
  Project,
  ProjectFilters,
  ProjectRepository,
  ProjectService,
  ProjectWithHealth,
  createProjectDTO,
  updateProjectDTO,
} from "./project.types";

const requiredCreateFields: (keyof createProjectDTO)[] = ["name", "scope"];

const editableFields: (keyof createProjectDTO)[] = [
  "name",
  "scope",
  "description",
  "photo_url",
  "client_id",
  "budget",
  "compute_cost_to_date",
  "railway_project_id",
  "start_date",
  "end_date",
  "status",
  "is_published",
  "public_tagline",
  "public_url",
  "public_category",
  "display_order",
  "featured",
];

async function attachHealth(
  db: Database,
  project: Project,
): Promise<ProjectWithHealth> {
  const health = await computeProjectHealth(db, project.id);

  return { ...project, health: health ?? "green" };
}

async function broadcastHealth(db: Database, project: Project): Promise<void> {
  const payload = await buildProjectHealthPayload(db, project.id);

  if (payload) emitProjectHealth(payload);
}

export class ProjectServ implements ProjectService {
  constructor(
    private repo: ProjectRepository,
    private db: Database,
  ) {}

  async createProject(
    details: createProjectDTO,
    actingUserId: string,
  ): Promise<ProjectWithHealth> {
    try {
      if (!details)
        throw new ServiceError("Project details must be provided", 400);

      for (let key of requiredCreateFields) {
        const value = details[key];

        if (value == null || value == undefined)
          throw new ServiceError(`${key} has an invalid value`, 400);
      }

      if (details.scope == "external" && !details.client_id)
        throw new ServiceError(
          "client_id is required when scope is external",
          400,
        );

      // Only one project may be featured at a time — unfeature whichever one
      // currently is before inserting this one, so the toggle is one step.
      if (details.featured) await this.repo.clearFeaturedProjects();

      const newProject = await this.repo.createProject(details);

      await broadcastHealth(this.db, newProject);

      await recordAudit({
        entity_type: "project",
        entity_id: newProject.id,
        action: "create",
        user_id: actingUserId,
        new_values: newProject,
      });

      return await attachHealth(this.db, newProject);
    } catch (error) {
      throw error;
    }
  }

  async editProject(
    projectId: string,
    details: updateProjectDTO,
    actingUserId: string,
  ): Promise<ProjectWithHealth> {
    try {
      if (!projectId || !details)
        throw new ServiceError(
          "Project id and new project details must be provided",
          400,
        );

      const currentProject = await this.repo.getProject(projectId);

      if (!currentProject) throw new ServiceError("Project not found", 404);

      let filteredDetails: Record<string, any> = {};

      for (let key of editableFields) {
        const value = details[key];

        if (value == undefined || value == null) continue;

        filteredDetails[key] = value;
      }

      const effectiveScope = filteredDetails.scope ?? currentProject.scope,
        effectiveClientId =
          "client_id" in filteredDetails
            ? filteredDetails.client_id
            : currentProject.client_id;

      if (effectiveScope == "external" && !effectiveClientId)
        throw new ServiceError(
          "client_id is required when scope is external",
          400,
        );

      if (Object.keys(filteredDetails).length <= 0)
        return await attachHealth(this.db, currentProject);

      // Same one-step toggle as createProject — unfeature any other project
      // before this one claims the slot.
      if (filteredDetails.featured === true)
        await this.repo.clearFeaturedProjects(projectId);

      const updatedProject = await this.repo.editProject(
        projectId,
        filteredDetails as updateProjectDTO,
      );

      await broadcastHealth(this.db, updatedProject);

      await recordAudit({
        entity_type: "project",
        entity_id: projectId,
        action: "update",
        user_id: actingUserId,
        old_values: currentProject,
        new_values: filteredDetails,
      });

      return await attachHealth(this.db, updatedProject);
    } catch (error) {
      throw error;
    }
  }

  async getProject(projectId: string): Promise<ProjectWithHealth> {
    try {
      if (!projectId)
        throw new ServiceError("Project id must be provided", 400);

      const project = await this.repo.getProject(projectId);

      if (!project) throw new ServiceError("Project not found", 404);

      return await attachHealth(this.db, project);
    } catch (error) {
      throw error;
    }
  }

  async getProjects(filters?: ProjectFilters): Promise<ProjectWithHealth[]> {
    try {
      const projects = await this.repo.getProjects(filters);

      return await Promise.all(
        projects.map((project) => attachHealth(this.db, project)),
      );
    } catch (error) {
      throw error;
    }
  }

  async getProjectComputeHistory(
    projectId: string,
  ): Promise<ComputeHistoryPoint[]> {
    try {
      if (!projectId)
        throw new ServiceError("Project id must be provided", 400);

      const project = await this.repo.getProject(projectId);

      if (!project) throw new ServiceError("Project not found", 404);

      if (!project.railway_project_id) return [];

      return await fetchRailwayUsageHistory(project.railway_project_id);
    } catch (error) {
      throw error;
    }
  }

  async deleteProject(projectId: string, actingUserId: string): Promise<void> {
    try {
      if (!projectId)
        throw new ServiceError("Project id must be provided", 400);

      const currentProject = await this.repo.getProject(projectId);

      if (!currentProject) throw new ServiceError("Project not found", 404);

      await this.repo.deleteProject(projectId);

      await recordAudit({
        entity_type: "project",
        entity_id: projectId,
        action: "delete",
        user_id: actingUserId,
        old_values: currentProject,
      });
    } catch (error) {
      throw error;
    }
  }
}
