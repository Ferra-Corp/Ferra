import { Database } from "../../Config/Database";
import { recordAudit } from "../Audit/audit.instance";
import { ServiceError } from "../../Utilities/Http";
import { emitProjectHealth } from "../../Utilities/Socket";
import { buildProjectHealthPayload } from "../Project/project.health";
import {
  Task,
  TaskFilters,
  TaskRepository,
  TaskService,
  createTaskDTO,
  updateTaskDTO,
} from "./task.types";

const requiredCreateFields: (keyof createTaskDTO)[] = [
  "project_id",
  "assignee_id",
  "title",
];

const editableFields: (keyof createTaskDTO)[] = [
  "project_id",
  "assignee_id",
  "title",
  "status",
  "priority",
  "due_date",
];

async function broadcastProjectHealth(
  db: Database,
  projectId: string,
): Promise<void> {
  const payload = await buildProjectHealthPayload(db, projectId);

  if (payload) emitProjectHealth(payload);
}

export class TaskServ implements TaskService {
  constructor(
    private repo: TaskRepository,
    private db: Database,
  ) {}

  async createTask(details: createTaskDTO, actingUserId: string): Promise<Task> {
    try {
      if (!details) throw new ServiceError("Task details must be provided", 400);

      for (let key of requiredCreateFields) {
        const value = details[key];

        if (value == null || value == undefined)
          throw new ServiceError(`${key} has an invalid value`, 400);
      }

      const newTask = await this.repo.createTask(details);

      await broadcastProjectHealth(this.db, newTask.project_id);

      await recordAudit({
        entity_type: "task",
        entity_id: newTask.id,
        action: "create",
        user_id: actingUserId,
        new_values: newTask,
      });

      return newTask;
    } catch (error) {
      throw error;
    }
  }

  async editTask(
    taskId: string,
    details: updateTaskDTO,
    actingUserId: string,
  ): Promise<Task> {
    try {
      if (!taskId || !details)
        throw new ServiceError("Task id and new task details must be provided", 400);

      let filteredDetails: Record<string, any> = {};

      for (let key of editableFields) {
        const value = details[key];

        if (value == undefined || value == null) continue;

        filteredDetails[key] = value;
      }

      if (Object.keys(filteredDetails).length <= 0)
        return await this.getTask(taskId);

      const currentTask = await this.repo.getTask(taskId);

      if (!currentTask) throw new ServiceError("Task not found", 404);

      const updatedTask = await this.repo.editTask(
        taskId,
        filteredDetails as updateTaskDTO,
      );

      await broadcastProjectHealth(this.db, updatedTask.project_id);

      await recordAudit({
        entity_type: "task",
        entity_id: taskId,
        action: "update",
        user_id: actingUserId,
        old_values: currentTask,
        new_values: filteredDetails,
      });

      return updatedTask;
    } catch (error) {
      throw error;
    }
  }

  async getTask(taskId: string): Promise<Task> {
    try {
      if (!taskId) throw new ServiceError("Task id must be provided", 400);

      const task = await this.repo.getTask(taskId);

      if (!task) throw new ServiceError("Task not found", 404);

      return task;
    } catch (error) {
      throw error;
    }
  }

  async getTasks(filters?: TaskFilters): Promise<Task[]> {
    try {
      return await this.repo.getTasks(filters);
    } catch (error) {
      throw error;
    }
  }

  async deleteTask(taskId: string, actingUserId: string): Promise<void> {
    try {
      if (!taskId) throw new ServiceError("Task id must be provided", 400);

      const task = await this.repo.getTask(taskId);

      await this.repo.deleteTask(taskId);

      if (task) {
        await broadcastProjectHealth(this.db, task.project_id);

        await recordAudit({
          entity_type: "task",
          entity_id: taskId,
          action: "delete",
          user_id: actingUserId,
          old_values: task,
        });
      }
    } catch (error) {
      throw error;
    }
  }
}
