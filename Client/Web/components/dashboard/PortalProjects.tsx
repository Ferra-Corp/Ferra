"use client"

import { useEffect, useMemo, useState, type FormEvent } from "react"
import Link from "next/link"
import { FolderKanban, Pencil, Plus, Server, Trash2 } from "lucide-react"
import { usePortalProject } from "@/_lib/Contexts/PortalProjectContext"
import { useAuth } from "@/_lib/Contexts/AuthContext"
import { formatDate } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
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
import { StatusBadge } from "./StatusBadge"
import {
  HealthIndicator,
  STATUS_LABEL,
  STATUS_TONE,
} from "./projectPresentation"
import type {
  ProjectScope,
  ProjectStatus,
  ProjectWithHealth,
} from "@/_lib/Types/project.types"

const selectClass =
  "h-8 min-w-0 max-w-[220px] truncate rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
const textareaClass =
  "w-full min-w-0 resize-y rounded-lg border border-input bg-transparent px-2.5 py-1.5 text-[13px] leading-relaxed transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"

const SCOPE_OPTIONS: ProjectScope[] = ["internal", "external"]
const STATUS_OPTIONS: ProjectStatus[] = ["active", "on_hold", "completed"]

type ClientOption = { id: string; company_name: string }

function ProjectFormDialog({
  open,
  onOpenChange,
  project,
  clients,
  onSubmit,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  project: ProjectWithHealth | null
  clients: ClientOption[]
  onSubmit: (dto: {
    name: string
    description: string | null
    scope: ProjectScope
    status: ProjectStatus
    client_id: string | null
    budget: string | null
    railway_project_id: string | null
    start_date: string | null
    end_date: string | null
    is_published: boolean
    featured: boolean
    public_tagline: string | null
    public_url: string | null
    public_category: string | null
    display_order: number | null
    photo_url: string | null
  }) => Promise<void>
}) {
  const [name, setName] = useState("")
  const [description, setDescription] = useState("")
  const [scope, setScope] = useState<ProjectScope>("internal")
  const [status, setStatus] = useState<ProjectStatus>("active")
  const [clientId, setClientId] = useState("")
  const [budget, setBudget] = useState("")
  const [railwayProjectId, setRailwayProjectId] = useState("")
  const [startDate, setStartDate] = useState("")
  const [endDate, setEndDate] = useState("")
  const [isPublished, setIsPublished] = useState(false)
  const [featured, setFeatured] = useState(false)
  const [publicTagline, setPublicTagline] = useState("")
  const [publicUrl, setPublicUrl] = useState("")
  const [publicCategory, setPublicCategory] = useState("")
  const [displayOrder, setDisplayOrder] = useState("")
  const [photoUrl, setPhotoUrl] = useState("")
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!open) return

    setName(project?.name ?? "")
    setDescription(project?.description ?? "")
    setScope(project?.scope ?? "internal")
    setStatus(project?.status ?? "active")
    setClientId(project?.client_id ?? "")
    setBudget(project?.budget ?? "")
    setRailwayProjectId(project?.railway_project_id ?? "")
    setStartDate(project?.start_date?.slice(0, 10) ?? "")
    setEndDate(project?.end_date?.slice(0, 10) ?? "")
    setIsPublished(project?.is_published ?? false)
    setFeatured(project?.featured ?? false)
    setPublicTagline(project?.public_tagline ?? "")
    setPublicUrl(project?.public_url ?? "")
    setPublicCategory(project?.public_category ?? "")
    setDisplayOrder(project?.display_order?.toString() ?? "")
    setPhotoUrl(project?.photo_url ?? "")
    setError(null)
  }, [open, project])

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!name.trim()) return setError("Name is required.")
    if (scope === "external" && !clientId)
      return setError("A client is required for external projects.")

    setError(null)
    setPending(true)
    try {
      await onSubmit({
        name: name.trim(),
        description: description.trim() || null,
        scope,
        status,
        client_id: clientId || null,
        budget: budget || null,
        railway_project_id: railwayProjectId.trim() || null,
        start_date: startDate || null,
        end_date: endDate || null,
        is_published: isPublished,
        featured,
        public_tagline: publicTagline.trim() || null,
        public_url: publicUrl.trim() || null,
        public_category: publicCategory.trim() || null,
        display_order: displayOrder.trim() ? Number(displayOrder) : null,
        photo_url: photoUrl.trim() || null,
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
          <DialogTitle>{project ? "Edit project" : "New project"}</DialogTitle>
          <DialogDescription>
            {project
              ? "Update this project's details."
              : "Add a new internal or client project."}
          </DialogDescription>
        </DialogHeader>
        <form
          onSubmit={submit}
          className="flex max-h-[70vh] flex-col gap-3 overflow-y-auto"
        >
          <div className="grid gap-1.5">
            <Label htmlFor="project-name" className="text-[13px] font-medium">
              Name
            </Label>
            <Input
              id="project-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="D&G Realtors — Property Listing Platform"
            />
          </div>
          <div className="grid gap-1.5">
            <Label
              htmlFor="project-description"
              className="text-[13px] font-medium"
            >
              Description
            </Label>
            <textarea
              id="project-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className={textareaClass}
            />
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="grid gap-1.5">
              <Label
                htmlFor="project-scope"
                className="text-[13px] font-medium"
              >
                Scope
              </Label>
              <select
                id="project-scope"
                value={scope}
                onChange={(e) => setScope(e.target.value as ProjectScope)}
                className={selectClass}
              >
                {SCOPE_OPTIONS.map((s) => (
                  <option key={s} value={s}>
                    {s === "internal" ? "Internal" : "External"}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid gap-1.5">
              <Label
                htmlFor="project-status"
                className="text-[13px] font-medium"
              >
                Status
              </Label>
              <select
                id="project-status"
                value={status}
                onChange={(e) => setStatus(e.target.value as ProjectStatus)}
                className={selectClass}
              >
                {STATUS_OPTIONS.map((s) => (
                  <option key={s} value={s}>
                    {STATUS_LABEL[s]}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="project-client" className="text-[13px] font-medium">
              Client {scope === "internal" && "(optional)"}
            </Label>
            <select
              id="project-client"
              value={clientId}
              onChange={(e) => setClientId(e.target.value)}
              className={selectClass}
            >
              <option value="">No client</option>
              {clients.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.company_name}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="grid gap-1.5">
              <Label
                htmlFor="project-budget"
                className="text-[13px] font-medium"
              >
                Budget
              </Label>
              <Input
                id="project-budget"
                type="number"
                step="any"
                min="0"
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
                placeholder="25000"
              />
            </div>
            <div className="grid gap-1.5">
              <Label
                htmlFor="project-railway"
                className="text-[13px] font-medium"
              >
                Railway project ID
              </Label>
              <Input
                id="project-railway"
                value={railwayProjectId}
                onChange={(e) => setRailwayProjectId(e.target.value)}
                placeholder="Optional"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="grid gap-1.5">
              <Label className="text-[13px] font-medium">Start date</Label>
              <DateField value={startDate} onChange={setStartDate} />
            </div>
            <div className="grid gap-1.5">
              <Label className="text-[13px] font-medium">End date</Label>
              <DateField value={endDate} onChange={setEndDate} />
            </div>
          </div>

          <hr className="border-[rgba(var(--ink),.1)]" />

          <div className="grid gap-1.5">
            <Label htmlFor="project-photo" className="text-[13px] font-medium">
              Public photo URL
            </Label>
            <Input
              id="project-photo"
              value={photoUrl}
              onChange={(e) => setPhotoUrl(e.target.value)}
              placeholder="https://…"
            />
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="grid gap-1.5">
              <Label
                htmlFor="project-public-category"
                className="text-[13px] font-medium"
              >
                Public category
              </Label>
              <Input
                id="project-public-category"
                value={publicCategory}
                onChange={(e) => setPublicCategory(e.target.value)}
                placeholder="Own product, Case study…"
              />
            </div>
            <div className="grid gap-1.5">
              <Label
                htmlFor="project-public-url"
                className="text-[13px] font-medium"
              >
                Link (optional)
              </Label>
              <Input
                id="project-public-url"
                value={publicUrl}
                onChange={(e) => setPublicUrl(e.target.value)}
                placeholder="https://…"
              />
            </div>
          </div>
          <div className="grid gap-1.5">
            <Label
              htmlFor="project-public-tagline"
              className="text-[13px] font-medium"
            >
              Public tagline
            </Label>
            <textarea
              id="project-public-tagline"
              value={publicTagline}
              onChange={(e) => setPublicTagline(e.target.value)}
              rows={2}
              className={textareaClass}
              placeholder="Shown on the public site — separate from the internal description above."
            />
          </div>
          <div className="grid gap-1.5">
            <Label
              htmlFor="project-display-order"
              className="text-[13px] font-medium"
            >
              Display order
            </Label>
            <Input
              id="project-display-order"
              type="number"
              value={displayOrder}
              onChange={(e) => setDisplayOrder(e.target.value)}
              placeholder="0"
            />
          </div>
          <label className="group/field-label flex items-center gap-2 text-[13px] font-medium">
            <Checkbox
              checked={isPublished}
              onCheckedChange={(checked) => setIsPublished(checked === true)}
            />
            Published on the public site
          </label>
          <div className="grid gap-1">
            <label className="group/field-label flex items-center gap-2 text-[13px] font-medium">
              <Checkbox
                checked={featured}
                onCheckedChange={(checked) => setFeatured(checked === true)}
              />
              Featured on the homepage
            </label>
            <p className="pl-6 text-[12px] text-[rgba(var(--ink),.55)]">
              Only one project can be featured at a time — picking this one
              will unfeature whichever project currently is.
            </p>
          </div>
          {error && <p className="text-xs text-destructive">{error}</p>}
          <DialogFooter className="mt-2">
            <DialogClose render={<Button type="button" variant="outline" />}>
              Cancel
            </DialogClose>
            <Button type="submit" disabled={pending}>
              {pending
                ? "Saving…"
                : project
                  ? "Save changes"
                  : "Create project"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function DeleteProjectButton({
  name,
  onConfirm,
}: {
  name: string
  onConfirm: () => void
}) {
  const [open, setOpen] = useState(false)

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <button
            type="button"
            aria-label={`Delete ${name}`}
            title="Delete"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[rgba(var(--ink),.5)] transition-colors hover:bg-destructive/10 hover:text-destructive"
          />
        }
      >
        <Trash2 className="h-4 w-4" />
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Delete “{name}”?</DialogTitle>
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

export function PortalProjects() {
  const { session } = useAuth()
  const {
    projects,
    loading,
    error,
    fetchProjects,
    createProject,
    updateProject,
    deleteProject,
  } = usePortalProject()
  const [clients, setClients] = useState<ClientOption[]>([])
  const [formOpen, setFormOpen] = useState(false)
  const [editingProject, setEditingProject] =
    useState<ProjectWithHealth | null>(null)

  const permissions =
    session?.type === "staff" ? session.profile.permissions : []
  const canManage = permissions.includes("project.manage")
  const canDelete = permissions.includes("project.delete")

  useEffect(() => {
    fetchProjects()
  }, [fetchProjects])

  useEffect(() => {
    fetch("/api/portal/clients")
      .then((r) => (r.ok ? r.json() : []))
      .then((list: ClientOption[]) => setClients(list))
      .catch(() => {})
  }, [])

  const clientNames = useMemo(
    () => Object.fromEntries(clients.map((c) => [c.id, c.company_name])),
    [clients]
  )

  const openCreate = () => {
    setEditingProject(null)
    setFormOpen(true)
  }

  const openEdit = (project: ProjectWithHealth) => {
    setEditingProject(project)
    setFormOpen(true)
  }

  const handleSubmit = async (dto: {
    name: string
    description: string | null
    scope: ProjectScope
    status: ProjectStatus
    client_id: string | null
    budget: string | null
    railway_project_id: string | null
    start_date: string | null
    end_date: string | null
    is_published: boolean
    featured: boolean
    public_tagline: string | null
    public_url: string | null
    public_category: string | null
    display_order: number | null
    photo_url: string | null
  }) => {
    if (editingProject) await updateProject(editingProject.id, dto)
    else await createProject(dto)
  }

  const sorted = [...projects].sort(
    (a, b) =>
      new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  )

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        eyebrow="Projects"
        title="Projects"
        description="Every internal and client project — health, budget, and Railway linkage in one place."
        action={
          canManage && (
            <Button type="button" onClick={openCreate}>
              <Plus className="h-4 w-4" />
              New project
            </Button>
          )
        }
      />

      {error && <p className="text-xs text-destructive">{error}</p>}

      {loading ? (
        <p className="text-[15px] text-[rgba(var(--ink),.65)]">Loading…</p>
      ) : sorted.length === 0 ? (
        <p className="text-[15px] text-[rgba(var(--ink),.65)]">
          No projects yet.
        </p>
      ) : (
        <div className="flex flex-col gap-2">
          {sorted.map((project) => (
            <div
              key={project.id}
              className="flex flex-col gap-3 rounded-xl border border-[rgba(var(--ink),.12)] bg-(--fx-bg) px-5 py-4 sm:flex-row sm:items-center sm:gap-4"
            >
              <div className="flex min-w-0 items-center gap-4 sm:flex-1">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-(--fx-tint) text-(--fx-deep)">
                  <FolderKanban className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <Link
                    href={`/portal/projects/${project.id}`}
                    className="truncate text-[14px] font-medium text-(--fx-text) hover:underline"
                  >
                    {project.name}
                  </Link>
                  <p className="mt-0.5 truncate text-[12px] text-[rgba(var(--ink),.5)]">
                    {project.client_id
                      ? (clientNames[project.client_id] ?? "Unknown client")
                      : "Internal"}
                    {project.railway_project_id && (
                      <span className="ml-1.5 inline-flex items-center gap-1 text-[rgba(var(--ink),.4)]">
                        <Server className="h-3 w-3" /> linked
                      </span>
                    )}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-3 sm:flex-nowrap sm:gap-4">
                <HealthIndicator health={project.health} />
                <StatusBadge
                  label={STATUS_LABEL[project.status]}
                  tone={STATUS_TONE[project.status]}
                />
                <StatusBadge
                  label={project.is_published ? "Published" : "Hidden"}
                  tone={project.is_published ? "positive" : "neutral"}
                />
                {project.featured && (
                  <StatusBadge label="Featured" tone="positive" />
                )}
                <span className="shrink-0 text-right text-[13px] text-[rgba(var(--ink),.6)] sm:w-25">
                  {project.budget
                    ? Number(project.budget).toLocaleString()
                    : "—"}
                </span>
                <span className="shrink-0 text-right text-[12px] text-[rgba(var(--ink),.5)] sm:w-22.5">
                  {project.end_date ? formatDate(project.end_date) : "—"}
                </span>
                {(canManage || canDelete) && (
                  <div className="flex shrink-0 items-center gap-1">
                    {canManage && (
                      <button
                        type="button"
                        aria-label={`Edit ${project.name}`}
                        title="Edit"
                        onClick={() => openEdit(project)}
                        className="flex h-8 w-8 items-center justify-center rounded-full text-[rgba(var(--ink),.5)] transition-colors hover:bg-[rgba(var(--ink),.07)] hover:text-(--fx-text)"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                    )}
                    {canDelete && (
                      <DeleteProjectButton
                        name={project.name}
                        onConfirm={() => deleteProject(project.id)}
                      />
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <ProjectFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        project={editingProject}
        clients={clients}
        onSubmit={handleSubmit}
      />
    </div>
  )
}
