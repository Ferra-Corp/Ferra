"use client"

import { useEffect, useRef, useState, type FormEvent } from "react"
import Image from "next/image"
import { isOptimizableImage } from "@/lib/utils"
import { ImageOff, Pencil, Plus, Trash2, Upload, X } from "lucide-react"
import { usePortalTeam } from "@/_lib/Contexts/PortalTeamContext"
import { useAuth } from "@/_lib/Contexts/AuthContext"
import { uploadTeamPhoto } from "@/_lib/Client/cloudinaryUpload"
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
import { StatusBadge } from "./StatusBadge"
import type { TeamMember } from "@/_lib/Types/team.types"

const textareaClass =
  "w-full min-w-0 resize-y rounded-lg border border-input bg-transparent px-2.5 py-1.5 text-[13px] leading-relaxed transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"

function sortMembers(members: TeamMember[]): TeamMember[] {
  return [...members].sort((a, b) => {
    const orderA = a.display_order ?? Number.MAX_SAFE_INTEGER,
      orderB = b.display_order ?? Number.MAX_SAFE_INTEGER

    if (orderA !== orderB) return orderA - orderB

    return a.full_name.localeCompare(b.full_name)
  })
}

function MemberFormDialog({
  open,
  onOpenChange,
  member,
  onSubmit,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  member: TeamMember | null
  onSubmit: (dto: {
    full_name: string
    job_title: string
    bio: string | null
    photo_url: string | null
    linkedin_url: string | null
    display_order: number | null
    is_published: boolean
  }) => Promise<void>
}) {
  const [fullName, setFullName] = useState("")
  const [jobTitle, setJobTitle] = useState("")
  const [bio, setBio] = useState("")
  const [photoUrl, setPhotoUrl] = useState("")
  const [pendingPhotoFile, setPendingPhotoFile] = useState<File | null>(null)
  const [linkedinUrl, setLinkedinUrl] = useState("")
  const [displayOrder, setDisplayOrder] = useState("")
  const [isPublished, setIsPublished] = useState(false)
  const [pending, setPending] = useState(false)
  const [uploadingPhoto, setUploadingPhoto] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!open) return

    setFullName(member?.full_name ?? "")
    setJobTitle(member?.job_title ?? "")
    setBio(member?.bio ?? "")
    setPhotoUrl(member?.photo_url ?? "")
    setPendingPhotoFile(null)
    setLinkedinUrl(member?.linkedin_url ?? "")
    setDisplayOrder(member?.display_order?.toString() ?? "")
    setIsPublished(member?.is_published ?? false)
    setError(null)
  }, [open, member])

  // Only ever a local blob preview — revoked whenever it's swapped or the
  // dialog closes, so it never uploads until the whole form is submitted.
  const pickPhoto = (file: File) => {
    if (photoUrl.startsWith("blob:")) URL.revokeObjectURL(photoUrl)

    setPendingPhotoFile(file)
    setPhotoUrl(URL.createObjectURL(file))
  }

  const removePhoto = () => {
    if (photoUrl.startsWith("blob:")) URL.revokeObjectURL(photoUrl)

    setPendingPhotoFile(null)
    setPhotoUrl("")
    if (fileInputRef.current) fileInputRef.current.value = ""
  }

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!fullName.trim()) return setError("Full name is required.")
    if (!jobTitle.trim()) return setError("Job title is required.")

    setError(null)
    setPending(true)
    try {
      let finalPhotoUrl = photoUrl.trim() || null

      // The file only actually uploads here, on submit — not the moment
      // it was picked.
      if (pendingPhotoFile) {
        setUploadingPhoto(true)
        try {
          finalPhotoUrl = await uploadTeamPhoto(pendingPhotoFile)
        } finally {
          setUploadingPhoto(false)
        }
      }

      await onSubmit({
        full_name: fullName.trim(),
        job_title: jobTitle.trim(),
        bio: bio.trim() || null,
        photo_url: finalPhotoUrl,
        linkedin_url: linkedinUrl.trim() || null,
        display_order: displayOrder.trim() ? Number(displayOrder) : null,
        is_published: isPublished,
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
          <DialogTitle>
            {member ? "Edit team member" : "Add team member"}
          </DialogTitle>
          <DialogDescription>
            {member
              ? "Update this person's public profile."
              : "Add someone to the public team page."}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="flex max-h-[70vh] flex-col gap-3 overflow-y-auto">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="grid gap-1.5">
              <Label htmlFor="member-name" className="text-[13px] font-medium">
                Full name
              </Label>
              <Input
                id="member-name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Jane Doe"
              />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="member-title" className="text-[13px] font-medium">
                Job title
              </Label>
              <Input
                id="member-title"
                value={jobTitle}
                onChange={(e) => setJobTitle(e.target.value)}
                placeholder="Software Engineer"
              />
            </div>
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="member-bio" className="text-[13px] font-medium">
              Bio
            </Label>
            <textarea
              id="member-bio"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              rows={3}
              className={textareaClass}
            />
          </div>
          <div className="grid gap-1.5">
            <Label className="text-[13px] font-medium">Photo</Label>
            <div className="flex items-center gap-3">
              <span className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[var(--fx-tint)] text-[var(--fx-deep)]">
                {photoUrl ? (
                  <Image
                    src={photoUrl}
                    alt=""
                    width={56}
                    height={56}
                    unoptimized={!isOptimizableImage(photoUrl)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <ImageOff className="h-5 w-5" />
                )}
              </span>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0]
                  if (file) pickPhoto(file)
                }}
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload className="h-4 w-4" />
                {photoUrl ? "Replace photo" : "Upload photo"}
              </Button>
              {photoUrl && (
                <button
                  type="button"
                  aria-label="Remove photo"
                  title="Remove photo"
                  onClick={removePhoto}
                  className="flex h-8 w-8 items-center justify-center rounded-full text-[rgba(var(--ink),.5)] transition-colors hover:bg-[rgba(var(--ink),.07)] hover:text-destructive"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
            <p className="text-[11px] text-[rgba(var(--ink),.5)]">
              {pendingPhotoFile
                ? "Uploads when you save."
                : "Uploads directly to Cloudinary — nothing sent until you save."}
            </p>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="grid gap-1.5">
              <Label htmlFor="member-linkedin" className="text-[13px] font-medium">
                LinkedIn URL
              </Label>
              <Input
                id="member-linkedin"
                value={linkedinUrl}
                onChange={(e) => setLinkedinUrl(e.target.value)}
                placeholder="https://linkedin.com/in/…"
              />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="member-order" className="text-[13px] font-medium">
                Display order
              </Label>
              <Input
                id="member-order"
                type="number"
                value={displayOrder}
                onChange={(e) => setDisplayOrder(e.target.value)}
                placeholder="0"
              />
            </div>
          </div>
          <label className="group/field-label flex items-center gap-2 text-[13px] font-medium">
            <Checkbox
              checked={isPublished}
              onCheckedChange={(checked) => setIsPublished(checked === true)}
            />
            Published on the public team page
          </label>
          {error && <p className="text-xs text-destructive">{error}</p>}
          <DialogFooter className="mt-2">
            <DialogClose render={<Button type="button" variant="outline" />}>
              Cancel
            </DialogClose>
            <Button type="submit" disabled={pending}>
              {uploadingPhoto
                ? "Uploading photo…"
                : pending
                  ? "Saving…"
                  : member
                    ? "Save changes"
                    : "Add member"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function DeleteMemberButton({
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
          <DialogTitle>Remove “{name}” from the team page?</DialogTitle>
          <DialogDescription>This can’t be undone.</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose render={<Button type="button" variant="outline" />}>
            Cancel
          </DialogClose>
          <Button type="button" variant="destructive" onClick={onConfirm}>
            Remove
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export function PortalTeam() {
  const { session } = useAuth()
  const { members, loading, error, fetchMembers, createMember, updateMember, deleteMember } =
    usePortalTeam()
  const [formOpen, setFormOpen] = useState(false)
  const [editingMember, setEditingMember] = useState<TeamMember | null>(null)

  const permissions =
    session?.type === "staff" ? session.profile.permissions : []
  const canManage = permissions.includes("team.manage")

  useEffect(() => {
    fetchMembers()
  }, [fetchMembers])

  const openCreate = () => {
    setEditingMember(null)
    setFormOpen(true)
  }

  const openEdit = (member: TeamMember) => {
    setEditingMember(member)
    setFormOpen(true)
  }

  const handleSubmit = async (dto: {
    full_name: string
    job_title: string
    bio: string | null
    photo_url: string | null
    linkedin_url: string | null
    display_order: number | null
    is_published: boolean
  }) => {
    if (editingMember) await updateMember(editingMember.id, dto)
    else await createMember(dto)
  }

  const sorted = sortMembers(members)

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        eyebrow="Marketing"
        title="Team"
        description="Who shows up on the public team page — draft profiles stay hidden until published."
        action={
          canManage && (
            <Button type="button" onClick={openCreate}>
              <Plus className="h-4 w-4" />
              Add team member
            </Button>
          )
        }
      />

      {error && <p className="text-xs text-destructive">{error}</p>}

      {loading ? (
        <p className="text-[15px] text-[rgba(var(--ink),.65)]">Loading…</p>
      ) : sorted.length === 0 ? (
        <p className="text-[15px] text-[rgba(var(--ink),.65)]">
          No team members yet.
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {sorted.map((member) => (
            <div
              key={member.id}
              className="flex flex-col gap-3 rounded-xl border border-[rgba(var(--ink),.12)] bg-[var(--fx-bg)] p-5"
            >
              <div className="flex items-start gap-3">
                <span className="flex h-12 w-12 shrink-0 overflow-hidden rounded-full bg-[var(--fx-tint)] text-[var(--fx-deep)]">
                  {member.photo_url ? (
                    <Image
                      src={member.photo_url}
                      unoptimized={!isOptimizableImage(member.photo_url)}
                      alt={member.full_name}
                      width={48}
                      height={48}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <span className="flex h-full w-full items-center justify-center">
                      <ImageOff className="h-5 w-5" />
                    </span>
                  )}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[14px] font-medium text-[var(--fx-text)]">
                    {member.full_name}
                  </p>
                  <p className="truncate text-[13px] text-[rgba(var(--ink),.6)]">
                    {member.job_title}
                  </p>
                </div>
                {canManage && (
                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      aria-label={`Edit ${member.full_name}`}
                      title="Edit"
                      onClick={() => openEdit(member)}
                      className="flex h-8 w-8 items-center justify-center rounded-full text-[rgba(var(--ink),.5)] transition-colors hover:bg-[rgba(var(--ink),.07)] hover:text-[var(--fx-text)]"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <DeleteMemberButton
                      name={member.full_name}
                      onConfirm={() => deleteMember(member.id)}
                    />
                  </div>
                )}
              </div>
              {member.bio && (
                <p className="text-[13px] text-[rgba(var(--ink),.65)]">
                  {member.bio}
                </p>
              )}
              <div className="mt-auto flex items-center justify-between pt-1">
                <StatusBadge
                  label={member.is_published ? "Published" : "Draft"}
                  tone={member.is_published ? "positive" : "neutral"}
                />
                <span className="text-[11px] text-[rgba(var(--ink),.45)]">
                  Order {member.display_order ?? "—"}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      <MemberFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        member={editingMember}
        onSubmit={handleSubmit}
      />
    </div>
  )
}
