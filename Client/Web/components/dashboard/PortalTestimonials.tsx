"use client"

import { useEffect, useRef, useState, type FormEvent } from "react"
import Image from "next/image"
import { isOptimizableImage } from "@/lib/utils"
import { ImageOff, Pencil, Plus, Star, Trash2, Upload, X } from "lucide-react"
import { usePortalTestimonial } from "@/_lib/Contexts/PortalTestimonialContext"
import { useAuth } from "@/_lib/Contexts/AuthContext"
import { uploadTestimonialPhoto } from "@/_lib/Client/cloudinaryUpload"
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
import type { Testimonial } from "@/_lib/Types/testimonial.types"

const textareaClass =
  "w-full min-w-0 resize-y rounded-lg border border-input bg-transparent px-2.5 py-1.5 text-[13px] leading-relaxed transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"

function sortTestimonials(testimonials: Testimonial[]): Testimonial[] {
  return [...testimonials].sort((a, b) => {
    const orderA = a.display_order ?? Number.MAX_SAFE_INTEGER,
      orderB = b.display_order ?? Number.MAX_SAFE_INTEGER

    if (orderA !== orderB) return orderA - orderB

    return a.name.localeCompare(b.name)
  })
}

function RatingStars({ rating }: { rating: number }) {
  return (
    <div
      className="flex items-center gap-0.5"
      aria-label={`${rating} out of 5 stars`}
    >
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          className={`h-3.5 w-3.5 ${
            n <= rating
              ? "fill-(--fx-accent) text-(--fx-accent)"
              : "text-[rgba(var(--ink),.2)]"
          }`}
        />
      ))}
    </div>
  )
}

function RatingInput({
  value,
  onChange,
}: {
  value: number
  onChange: (value: number) => void
}) {
  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          aria-label={`${n} star${n === 1 ? "" : "s"}`}
          onClick={() => onChange(n)}
          className="flex h-7 w-7 items-center justify-center"
        >
          <Star
            className={`h-5 w-5 ${
              n <= value
                ? "fill-(--fx-accent) text-(--fx-accent)"
                : "text-[rgba(var(--ink),.25)]"
            }`}
          />
        </button>
      ))}
    </div>
  )
}

function TestimonialFormDialog({
  open,
  onOpenChange,
  testimonial,
  onSubmit,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  testimonial: Testimonial | null
  onSubmit: (dto: {
    name: string
    company: string | null
    profile_url: string | null
    quote: string
    rating: number
    attribution: string | null
    display_order: number | null
    is_published: boolean
  }) => Promise<void>
}) {
  const [name, setName] = useState("")
  const [company, setCompany] = useState("")
  const [profileUrl, setProfileUrl] = useState("")
  const [pendingPhotoFile, setPendingPhotoFile] = useState<File | null>(null)
  const [quote, setQuote] = useState("")
  const [rating, setRating] = useState(5)
  const [attribution, setAttribution] = useState("")
  const [displayOrder, setDisplayOrder] = useState("")
  const [isPublished, setIsPublished] = useState(false)
  const [pending, setPending] = useState(false)
  const [uploadingPhoto, setUploadingPhoto] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!open) return

    setName(testimonial?.name ?? "")
    setCompany(testimonial?.company ?? "")
    setProfileUrl(testimonial?.profile_url ?? "")
    setPendingPhotoFile(null)
    setQuote(testimonial?.quote ?? "")
    setRating(testimonial?.rating ?? 5)
    setAttribution(testimonial?.attribution ?? "")
    setDisplayOrder(testimonial?.display_order?.toString() ?? "")
    setIsPublished(testimonial?.is_published ?? false)
    setError(null)
  }, [open, testimonial])

  // Only ever a local blob preview — revoked whenever it's swapped or the
  // dialog closes, so it never uploads until the whole form is submitted.
  const pickPhoto = (file: File) => {
    if (profileUrl.startsWith("blob:")) URL.revokeObjectURL(profileUrl)

    setPendingPhotoFile(file)
    setProfileUrl(URL.createObjectURL(file))
  }

  const removePhoto = () => {
    if (profileUrl.startsWith("blob:")) URL.revokeObjectURL(profileUrl)

    setPendingPhotoFile(null)
    setProfileUrl("")
    if (fileInputRef.current) fileInputRef.current.value = ""
  }

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!name.trim()) return setError("Name is required.")
    if (!quote.trim()) return setError("Quote is required.")
    if (!rating) return setError("Rating is required.")

    setError(null)
    setPending(true)
    try {
      let finalProfileUrl = profileUrl.trim() || null

      // The file only actually uploads here, on submit — not the moment
      // it was picked.
      if (pendingPhotoFile) {
        setUploadingPhoto(true)
        try {
          finalProfileUrl = await uploadTestimonialPhoto(pendingPhotoFile)
        } finally {
          setUploadingPhoto(false)
        }
      }

      await onSubmit({
        name: name.trim(),
        company: company.trim() || null,
        profile_url: finalProfileUrl,
        quote: quote.trim(),
        rating,
        attribution: attribution.trim() || null,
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
            {testimonial ? "Edit testimonial" : "Add testimonial"}
          </DialogTitle>
          <DialogDescription>
            {testimonial
              ? "Update this testimonial."
              : "Add a testimonial to feature on the public site."}
          </DialogDescription>
        </DialogHeader>
        <form
          onSubmit={submit}
          className="flex max-h-[70vh] flex-col gap-3 overflow-y-auto"
        >
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="grid gap-1.5">
              <Label
                htmlFor="testimonial-name"
                className="text-[13px] font-medium"
              >
                Name
              </Label>
              <Input
                id="testimonial-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Jane Doe"
              />
            </div>
            <div className="grid gap-1.5">
              <Label
                htmlFor="testimonial-company"
                className="text-[13px] font-medium"
              >
                Company
              </Label>
              <Input
                id="testimonial-company"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                placeholder="Optional — leave blank for an individual"
              />
            </div>
          </div>
          <div className="grid gap-1.5">
            <Label
              htmlFor="testimonial-attribution"
              className="text-[13px] font-medium"
            >
              Attribution
            </Label>
            <Input
              id="testimonial-attribution"
              value={attribution}
              onChange={(e) => setAttribution(e.target.value)}
              placeholder="Optional — e.g. Operations Director"
            />
          </div>
          <div className="grid gap-1.5">
            <Label
              htmlFor="testimonial-quote"
              className="text-[13px] font-medium"
            >
              Quote
            </Label>
            <textarea
              id="testimonial-quote"
              value={quote}
              onChange={(e) => setQuote(e.target.value)}
              rows={3}
              className={textareaClass}
            />
          </div>
          <div className="grid gap-1.5">
            <Label className="text-[13px] font-medium">Rating</Label>
            <RatingInput value={rating} onChange={setRating} />
          </div>
          <div className="grid gap-1.5">
            <Label className="text-[13px] font-medium">Profile photo</Label>
            <div className="flex items-center gap-3">
              <span className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-full bg-(--fx-tint) text-(--fx-deep)">
                {profileUrl ? (
                  <Image
                    src={profileUrl}
                    alt=""
                    width={56}
                    height={56}
                    unoptimized={!isOptimizableImage(profileUrl)}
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
                {profileUrl ? "Replace photo" : "Upload photo"}
              </Button>
              {profileUrl && (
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
          <div className="grid gap-1.5">
            <Label
              htmlFor="testimonial-order"
              className="text-[13px] font-medium"
            >
              Display order
            </Label>
            <Input
              id="testimonial-order"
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
                  : testimonial
                    ? "Save changes"
                    : "Add testimonial"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function DeleteTestimonialButton({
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
            aria-label={`Delete testimonial from ${name}`}
            title="Delete"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[rgba(var(--ink),.5)] transition-colors hover:bg-destructive/10 hover:text-destructive"
          />
        }
      >
        <Trash2 className="h-4 w-4" />
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Remove testimonial from “{name}”?</DialogTitle>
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

export function PortalTestimonials() {
  const { session } = useAuth()
  const {
    testimonials,
    loading,
    error,
    fetchTestimonials,
    createTestimonial,
    updateTestimonial,
    deleteTestimonial,
  } = usePortalTestimonial()
  const [formOpen, setFormOpen] = useState(false)
  const [editingTestimonial, setEditingTestimonial] =
    useState<Testimonial | null>(null)

  const permissions =
    session?.type === "staff" ? session.profile.permissions : []
  const canManage = permissions.includes("testimonial.manage")

  useEffect(() => {
    fetchTestimonials()
  }, [fetchTestimonials])

  const openCreate = () => {
    setEditingTestimonial(null)
    setFormOpen(true)
  }

  const openEdit = (testimonial: Testimonial) => {
    setEditingTestimonial(testimonial)
    setFormOpen(true)
  }

  const handleSubmit = async (dto: {
    name: string
    company: string | null
    profile_url: string | null
    quote: string
    rating: number
    attribution: string | null
    display_order: number | null
    is_published: boolean
  }) => {
    if (editingTestimonial) await updateTestimonial(editingTestimonial.id, dto)
    else await createTestimonial(dto)
  }

  const sorted = sortTestimonials(testimonials)

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        eyebrow="Marketing"
        title="Testimonials"
        description="Client quotes featured on the public site — draft entries stay hidden until published."
        action={
          canManage && (
            <Button type="button" onClick={openCreate}>
              <Plus className="h-4 w-4" />
              Add testimonial
            </Button>
          )
        }
      />

      {error && <p className="text-xs text-destructive">{error}</p>}

      {loading ? (
        <p className="text-[15px] text-[rgba(var(--ink),.65)]">Loading…</p>
      ) : sorted.length === 0 ? (
        <p className="text-[15px] text-[rgba(var(--ink),.65)]">
          No testimonials yet.
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {sorted.map((testimonial) => (
            <div
              key={testimonial.id}
              className="flex flex-col gap-3 rounded-xl border border-[rgba(var(--ink),.12)] bg-(--fx-bg) p-5"
            >
              <div className="flex items-start gap-3">
                <span className="flex h-12 w-12 shrink-0 overflow-hidden rounded-full bg-(--fx-tint) text-(--fx-deep)">
                  {testimonial.profile_url ? (
                    <Image
                      src={testimonial.profile_url}
                      unoptimized={!isOptimizableImage(testimonial.profile_url)}
                      alt={testimonial.name}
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
                  <p className="truncate text-[14px] font-medium text-(--fx-text)">
                    {testimonial.name}
                  </p>
                  <p className="truncate text-[13px] text-[rgba(var(--ink),.6)]">
                    {[testimonial.attribution, testimonial.company]
                      .filter(Boolean)
                      .join(", ") || "—"}
                  </p>
                </div>
                {canManage && (
                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      aria-label={`Edit testimonial from ${testimonial.name}`}
                      title="Edit"
                      onClick={() => openEdit(testimonial)}
                      className="flex h-8 w-8 items-center justify-center rounded-full text-[rgba(var(--ink),.5)] transition-colors hover:bg-[rgba(var(--ink),.07)] hover:text-(--fx-text)"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <DeleteTestimonialButton
                      name={testimonial.name}
                      onConfirm={() => deleteTestimonial(testimonial.id)}
                    />
                  </div>
                )}
              </div>
              <RatingStars rating={testimonial.rating} />
              <p className="text-[13px] text-[rgba(var(--ink),.65)]">
                “{testimonial.quote}”
              </p>
              <div className="mt-auto flex items-center justify-between pt-1">
                <StatusBadge
                  label={testimonial.is_published ? "Published" : "Draft"}
                  tone={testimonial.is_published ? "positive" : "neutral"}
                />
                <span className="text-[11px] text-[rgba(var(--ink),.45)]">
                  Order {testimonial.display_order ?? "—"}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      <TestimonialFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        testimonial={editingTestimonial}
        onSubmit={handleSubmit}
      />
    </div>
  )
}
