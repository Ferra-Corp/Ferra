export type TaskStatus = "todo" | "in_progress" | "blocked" | "done";
export type TaskPriority = "low" | "medium" | "high";

export type Task = {
  id: string;
  project_id: string;
  assignee_id: string;
  title: string;
  status: TaskStatus;
  priority: TaskPriority;
  due_date: string | null;
  created_at: string;
  updated_at: string | null;
};

export type createTaskDTO = Pick<Task, "project_id" | "assignee_id" | "title"> &
  Partial<Pick<Task, "status" | "priority" | "due_date">>;
export type updateTaskDTO = Partial<createTaskDTO>;

export type TaskFilters = {
  project_id?: string;
  assignee_id?: string;
  status?: TaskStatus;
};

export interface TaskRepository {
  createTask: (details: createTaskDTO) => Promise<Task>;
  editTask: (taskId: string, details: updateTaskDTO) => Promise<Task>;
  getTask: (taskId: string) => Promise<Task | null>;
  getTasks: (filters?: TaskFilters) => Promise<Task[]>;
  deleteTask: (taskId: string) => Promise<void>;
}

export interface TaskService {
  createTask: (details: createTaskDTO, actingUserId: string) => Promise<Task>;
  editTask: (
    taskId: string,
    details: updateTaskDTO,
    actingUserId: string,
  ) => Promise<Task>;
  getTask: (taskId: string) => Promise<Task>;
  getTasks: (filters?: TaskFilters) => Promise<Task[]>;
  deleteTask: (taskId: string, actingUserId: string) => Promise<void>;
}
