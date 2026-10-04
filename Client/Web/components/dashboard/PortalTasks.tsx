"use client"

import { useEffect, useMemo, useState, type FormEvent } from "react"
import {
  ChevronDown,
  ChevronRight,
  ListChecks,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react"
import { usePortalTask } from "@/_lib/Contexts/PortalTaskContext"
import { useAuth } from "@/_lib/Contexts/AuthContext"
import { formatDate } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { PageHeader } from "./PageHeader"
import { DateField } from "./DateField"
import { StatusBadge, type BadgeTone } from "./StatusBadge"
import type { Task, TaskPriority, TaskStatus } from "@/_lib/Types/task.types"

const selectClass =
  "h-8 min-w-0 max-w-[220px] truncate rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"

const STATUS_OPTIONS: TaskStatus[] = ["todo", "in_progress", "blocked", "done"]
const PRIORITY_OPTIONS: TaskPriority[] = ["low", "medium", "high"]

const STATUS_LABEL: Record<TaskStatus, string> = {
  todo: "To do",
  in_progress: "In progress",
  blocked: "Blocked",
  done: "Done",
}
const STATUS_TONE: Record<TaskStatus, BadgeTone> = {
  todo: "neutral",
  in_progress: "neutral",
  blocked: "negative",
  done: "positive",
}
const PRIORITY_LABEL: Record<TaskPriority, string> = {
  low: "Low",
  medium: "Medium",
  high: "High",
}
const PRIORITY_COLOR: Record<TaskPriority, string> = {
  low: "#22c55e",
  medium: "#5980a6",
  high: "#ef4444",
}

type ProjectOption = { id: string; name: string }
type StaffOption = { id: string; first_name: string; last_name: string }

export function isOverdue(task: Task): boolean {
  if (!task.due_date || task.status === "done") return false
  return new Date(task.due_date) < new Date(new Date().toDateString())
}

function TaskFormDialog({
  open,
  onOpenChange,
  task,
  projects,
  staff,
  onSubmit,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  task: Task | null
  projects: ProjectOption[]
  staff: StaffOption[]
  onSubmit: (dto: {
    project_id: string
    assignee_id: string
    title: string
    status: TaskStatus
    priority: TaskPriority
    due_date: string | null
  }) => Promise<void>
}) {
  const [projectId, setProjectId] = useState("")
  const [assigneeId, setAssigneeId] = useState("")
  const [title, setTitle] = useState("")
  const [status, setStatus] = useState<TaskStatus>("todo")
  const [priority, setPriority] = useState<TaskPriority>("medium")
  const [dueDate, setDueDate] = useState("")
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!open) return

    setProjectId(task?.project_id ?? projects[0]?.id ?? "")
    setAssigneeId(task?.assignee_id ?? staff[0]?.id ?? "")
    setTitle(task?.title ?? "")
    setStatus(task?.status ?? "todo")
    setPriority(task?.priority ?? "medium")
    setDueDate(task?.due_date?.slice(0, 10) ?? "")
    setError(null)
  }, [open, task, projects, staff])

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!title.trim()) return setError("Title is required.")
    if (!projectId) return setError("A project is required.")
    if (!assigneeId) return setError("An assignee is required.")

    setError(null)
    setPending(true)
    try {
      await onSubmit({
        project_id: projectId,
        assignee_id: assigneeId,
        title: title.trim(),
        status,
        priority,
        due_date: dueDate || null,
      })
      onOpenChange(false)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save.")
    } finally {
      setPending(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{task ? "Edit task" : "New task"}</DialogTitle>
          <DialogDescription>
            {task ? "Update this task's details." : "Add a task to a project."}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="flex flex-col gap-3">
          <div className="grid gap-1.5">
            <Label htmlFor="task-title" className="text-[13px] font-medium">
              Title
            </Label>
            <Input
              id="task-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Set up staging environment"
            />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="task-project" className="text-[13px] font-medium">
              Project
            </Label>
            <select
              id="task-project"
              value={projectId}
              onChange={(e) => setProjectId(e.target.value)}
              className={selectClass}
            >
              {projects.length === 0 && <option value="">No projects yet</option>}
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="task-assignee" className="text-[13px] font-medium">
              Assignee
            </Label>
            <select
              id="task-assignee"
              value={assigneeId}
              onChange={(e) => setAssigneeId(e.target.value)}
              className={selectClass}
            >
              {staff.length === 0 && <option value="">No staff yet</option>}
              {staff.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.first_name} {s.last_name}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="grid gap-1.5">
              <Label htmlFor="task-status" className="text-[13px] font-medium">
                Status
              </Label>
              <select
                id="task-status"
                value={status}
                onChange={(e) => setStatus(e.target.value as TaskStatus)}
                className={selectClass}
              >
                {STATUS_OPTIONS.map((s) => (
                  <option key={s} value={s}>
                    {STATUS_LABEL[s]}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="task-priority" className="text-[13px] font-medium">
                Priority
              </Label>
              <select
                id="task-priority"
                value={priority}
                onChange={(e) => setPriority(e.target.value as TaskPriority)}
                className={selectClass}
              >
                {PRIORITY_OPTIONS.map((p) => (
                  <option key={p} value={p}>
                    {PRIORITY_LABEL[p]}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="grid gap-1.5">
            <Label className="text-[13px] font-medium">Due date (optional)</Label>
            <DateField value={dueDate} onChange={setDueDate} />
          </div>
          {error && <p className="text-xs text-destructive">{error}</p>}
          <DialogFooter className="mt-2">
            <DialogClose render={<Button type="button" variant="outline" />}>
              Cancel
            </DialogClose>
            <Button type="submit" disabled={pending}>
              {pending ? "Saving…" : task ? "Save changes" : "Add task"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function DeleteTaskButton({ title, onConfirm }: { title: string; onConfirm: () => void }) {
  const [open, setOpen] = useState(false)

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <button
            type="button"
            aria-label={`Delete ${title}`}
            title="Delete"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[rgba(var(--ink),.5)] transition-colors hover:bg-destructive/10 hover:text-destructive"
          />
        }
      >
        <Trash2 className="h-4 w-4" />
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Delete “{title}”?</DialogTitle>
          <DialogDescription>This can’t be undone.</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose render={<Button type="button" variant="outline" />}>
            Cancel
          </DialogClose>
          <Button type="button" variant="destructive" onClick={onConfirm}>
            Delete
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export function PortalTasks() {
  const { session } = useAuth()
  const { tasks, loading, error, fetchTasks, createTask, updateTask, deleteTask } =
    usePortalTask()
  const [projects, setProjects] = useState<ProjectOption[]>([])
  const [staff, setStaff] = useState<StaffOption[]>([])
  const [formOpen, setFormOpen] = useState(false)
  const [editingTask, setEditingTask] = useState<Task | null>(null)
  const [collapsedProjects, setCollapsedProjects] = useState<Set<string>>(
    new Set()
  )

  const permissions =
    session?.type === "staff" ? session.profile.permissions : []
  const canManage = permissions.includes("task.manage")

  useEffect(() => {
    fetchTasks()
  }, [fetchTasks])

  useEffect(() => {
    fetch("/api/portal/projects")
      .then((r) => (r.ok ? r.json() : []))
      .then((list: ProjectOption[]) => setProjects(list))
      .catch(() => {})
    fetch("/api/portal/users")
      .then((r) => (r.ok ? r.json() : []))
      .then((list: StaffOption[]) => setStaff(list))
      .catch(() => {})
  }, [])

  const projectNames = useMemo(
    () => Object.fromEntries(projects.map((p) => [p.id, p.name])),
    [projects]
  )
  const staffNames = useMemo(
    () =>
      Object.fromEntries(
        staff.map((s) => [s.id, `${s.first_name} ${s.last_name}`])
      ),
    [staff]
  )

  const openCreate = () => {
    setEditingTask(null)
    setFormOpen(true)
  }

  const openEdit = (task: Task) => {
    setEditingTask(task)
    setFormOpen(true)
  }

  const handleSubmit = async (dto: {
    project_id: string
    assignee_id: string
    title: string
    status: TaskStatus
    priority: TaskPriority
    due_date: string | null
  }) => {
    if (editingTask) await updateTask(editingTask.id, dto)
    else await createTask(dto)
  }

  const toggleProject = (projectId: string) => {
    setCollapsedProjects((prev) => {
      const next = new Set(prev)
      if (next.has(projectId)) next.delete(projectId)
      else next.add(projectId)
      return next
    })
  }

  const sorted = [...tasks].sort((a, b) => {
    const overdueDiff = Number(isOverdue(b)) - Number(isOverdue(a))
    if (overdueDiff !== 0) return overdueDiff
    return new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  })

  const groups = (() => {
    const byProject = new Map<string, Task[]>()
    for (const task of sorted) {
      const list = byProject.get(task.project_id)
      if (list) list.push(task)
      else byProject.set(task.project_id, [task])
    }
    return Array.from(byProject.entries())
      .map(([projectId, groupTasks]) => ({
        projectId,
        projectName: projectNames[projectId] ?? "Unknown project",
        tasks: groupTasks,
        overdueCount: groupTasks.filter(isOverdue).length,
      }))
      .sort((a, b) => a.projectName.localeCompare(b.projectName))
  })()

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        eyebrow="Projects"
        title="Tasks"
        description="Work items across every project, assigned to staff — overdue ones surface first."
        action={
          canManage &&
          projects.length > 0 &&
          staff.length > 0 && (
            <Button type="button" onClick={openCreate}>
              <Plus className="h-4 w-4" />
              New task
            </Button>
          )
        }
      />

      {error && <p className="text-xs text-destructive">{error}</p>}

      {loading ? (
        <p className="text-[15px] text-[rgba(var(--ink),.65)]">Loading…</p>
      ) : sorted.length === 0 ? (
        <p className="text-[15px] text-[rgba(var(--ink),.65)]">
          No tasks yet.
        </p>
      ) : (
        <div className="flex flex-col gap-6">
          {groups.map((group) => {
            const collapsed = collapsedProjects.has(group.projectId)

            return (
              <div key={group.projectId} className="flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => toggleProject(group.projectId)}
                  className="flex items-center gap-2 text-left"
                >
                  {collapsed ? (
                    <ChevronRight className="h-4 w-4 shrink-0 text-[rgba(var(--ink),.5)]" />
                  ) : (
                    <ChevronDown className="h-4 w-4 shrink-0 text-[rgba(var(--ink),.5)]" />
                  )}
                  <span className="text-[13px] font-semibold text-[var(--fx-text)]">
                    {group.projectName}
                  </span>
                  <span className="rounded-full bg-[rgba(var(--ink),.08)] px-2 py-0.5 text-[11px] font-medium text-[rgba(var(--ink),.6)]">
                    {group.tasks.length}
                  </span>
                  {group.overdueCount > 0 && (
                    <span className="text-[11px] font-medium text-destructive">
                      {group.overdueCount} overdue
                    </span>
                  )}
                </button>

                {!collapsed && (
                  <div className="flex flex-col gap-2">
                    {group.tasks.map((task) => {
                      const overdue = isOverdue(task)

                      return (
                        <div
                          key={task.id}
                          className="flex flex-col gap-3 rounded-xl border border-[rgba(var(--ink),.12)] bg-[var(--fx-bg)] px-5 py-4 sm:flex-row sm:items-center sm:gap-4"
                        >
                          <div className="flex min-w-0 items-center gap-4 sm:flex-1">
                            <span
                              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full"
                              style={{
                                backgroundColor: `${PRIORITY_COLOR[task.priority]}1a`,
                                color: PRIORITY_COLOR[task.priority],
                              }}
                              title={`${PRIORITY_LABEL[task.priority]} priority`}
                            >
                              <ListChecks className="h-4 w-4" />
                            </span>
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-[14px] font-medium text-[var(--fx-text)]">
                                {task.title}
                              </p>
                              <p className="mt-0.5 truncate text-[12px] text-[rgba(var(--ink),.5)]">
                                {staffNames[task.assignee_id] ?? "Unassigned"}
                              </p>
                            </div>
                          </div>
                          <div className="flex flex-wrap items-center gap-3 sm:flex-nowrap sm:gap-4">
                            <StatusBadge
                              label={STATUS_LABEL[task.status]}
                              tone={STATUS_TONE[task.status]}
                            />
                            <span
                              className={`shrink-0 text-right text-[12px] sm:w-[90px] ${
                                overdue
                                  ? "font-semibold text-destructive"
                                  : "text-[rgba(var(--ink),.5)]"
                              }`}
                            >
                              {task.due_date ? formatDate(task.due_date) : "—"}
                            </span>
                            {canManage && (
                              <div className="flex shrink-0 items-center gap-1">
                                <button
                                  type="button"
                                  aria-label={`Edit ${task.title}`}
                                  title="Edit"
                                  onClick={() => openEdit(task)}
                                  className="flex h-8 w-8 items-center justify-center rounded-full text-[rgba(var(--ink),.5)] transition-colors hover:bg-[rgba(var(--ink),.07)] hover:text-[var(--fx-text)]"
                                >
                                  <Pencil className="h-4 w-4" />
                                </button>
                                <DeleteTaskButton
                                  title={task.title}
                                  onConfirm={() => deleteTask(task.id)}
                                />
                              </div>
                            )}
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}

      <TaskFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        task={editingTask}
        projects={projects}
        staff={staff}
        onSubmit={handleSubmit}
      />
    </div>
  )
}
