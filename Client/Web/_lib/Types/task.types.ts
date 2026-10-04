export type TaskStatus = "todo" | "in_progress" | "blocked" | "done"
export type TaskPriority = "low" | "medium" | "high"

export type Task = {
  id: string
  project_id: string
  assignee_id: string
  title: string
  status: TaskStatus
  priority: TaskPriority
  due_date: string | null
  created_at: string
  updated_at: string | null
}

export type createTaskDTO = Pick<Task, "project_id" | "assignee_id" | "title"> &
  Partial<Pick<Task, "status" | "priority" | "due_date">>

export type updateTaskDTO = Partial<createTaskDTO>

export type TaskFilters = {
  project_id?: string
  assignee_id?: string
  status?: TaskStatus
}
