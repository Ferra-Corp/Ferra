"use client"

import { useEffect, useMemo, useState, type FormEvent } from "react"
import { CalendarIcon, Pencil, Plus, Trash2 } from "lucide-react"
import { usePortalEvents } from "@/_lib/Contexts/PortalEventsContext"
import { useAuth } from "@/_lib/Contexts/AuthContext"
import { formatDateTime } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Calendar } from "@/components/ui/calendar"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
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
import { PortalEventsCalendar } from "./PortalEventsCalendar"
import { StatusBadge, type BadgeTone } from "./StatusBadge"
import type { EventPriority, FerraEvent } from "@/_lib/Types/event.types"

const PRIORITY_OPTIONS: EventPriority[] = [
  "negligible",
  "low",
  "moderate",
  "high",
  "critical",
]

const PRIORITY_LABEL: Record<EventPriority, string> = {
  negligible: "Negligible",
  low: "Low",
  moderate: "Moderate",
  high: "High",
  critical: "Critical",
}

const PRIORITY_TONE: Record<EventPriority, BadgeTone> = {
  negligible: "positive",
  low: "positive",
  moderate: "neutral",
  high: "negative",
  critical: "negative",
}

const textareaClass =
  "w-full min-w-0 resize-y rounded-lg border border-input bg-transparent px-2.5 py-1.5 text-[13px] leading-relaxed transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"

function pad(n: number): string {
  return String(n).padStart(2, "0")
}

function timeStringFrom(date: Date): string {
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`
}

function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  )
}

// The user asked specifically for Calendar + Popover as the date picker; the
// time-of-day sits alongside it as a plain input since event_date is a full
// timestamp, not just a date.
function DateTimeField({
  value,
  onChange,
}: {
  value: string
  onChange: (iso: string) => void
}) {
  const [open, setOpen] = useState(false)
  const dateObj = value ? new Date(value) : undefined

  const applyDate = (date: Date | undefined) => {
    if (!date) return

    const next = new Date(date)

    if (dateObj) next.setHours(dateObj.getHours(), dateObj.getMinutes(), 0, 0)
    else next.setHours(9, 0, 0, 0)

    onChange(next.toISOString())
    setOpen(false)
  }

  const applyTime = (time: string) => {
    const [hours, minutes] = time.split(":").map(Number),
      next = dateObj ? new Date(dateObj) : new Date()

    next.setHours(hours, minutes, 0, 0)
    onChange(next.toISOString())
  }

  return (
    <div className="flex gap-2">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger
          render={
            <Button
              type="button"
              variant="outline"
              className="flex-1 justify-start gap-2 font-normal"
            />
          }
        >
          <CalendarIcon className="h-4 w-4" />
          {dateObj
            ? dateObj.toLocaleDateString(undefined, {
                year: "numeric",
                month: "short",
                day: "numeric",
              })
            : "Pick a date"}
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0">
          <Calendar mode="single" selected={dateObj} onSelect={applyDate} />
        </PopoverContent>
      </Popover>
      <input
        type="time"
        value={dateObj ? timeStringFrom(dateObj) : "09:00"}
        onChange={(e) => applyTime(e.target.value)}
        className="h-8 rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
      />
    </div>
  )
}

function EventFormDialog({
  open,
  onOpenChange,
  event,
  onSubmit,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  event: FerraEvent | null
  onSubmit: (dto: {
    title: string
    description: string
    priority: EventPriority
    event_date: string
  }) => Promise<void>
}) {
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [priority, setPriority] = useState<EventPriority>("moderate")
  const [eventDate, setEventDate] = useState("")
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!open) return

    setTitle(event?.title ?? "")
    setDescription(event?.description ?? "")
    setPriority(event?.priority ?? "moderate")
    setEventDate(event?.event_date ?? "")
    setError(null)
  }, [open, event])

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!title.trim()) return setError("Title is required.")
    if (!description.trim()) return setError("Description is required.")
    if (!eventDate) return setError("Pick a date and time.")

    setError(null)
    setPending(true)
    try {
      await onSubmit({
        title: title.trim(),
        description: description.trim(),
        priority,
        event_date: eventDate,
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
          <DialogTitle>{event ? "Edit event" : "New event"}</DialogTitle>
          <DialogDescription>
            {event
              ? "Update the details of this event."
              : "Log a new event for the team."}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="flex flex-col gap-3">
          <div className="grid gap-1.5">
            <Label htmlFor="event-title" className="text-[13px] font-medium">
              Title
            </Label>
            <Input
              id="event-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Database failover drill"
            />
          </div>
          <div className="grid gap-1.5">
            <Label
              htmlFor="event-description"
              className="text-[13px] font-medium"
            >
              Description
            </Label>
            <textarea
              id="event-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className={textareaClass}
            />
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="grid gap-1.5">
              <Label
                htmlFor="event-priority"
                className="text-[13px] font-medium"
              >
                Priority
              </Label>
              <select
                id="event-priority"
                value={priority}
                onChange={(e) =>
                  setPriority(e.target.value as EventPriority)
                }
                className="h-8 min-w-0 max-w-[220px] truncate rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                {PRIORITY_OPTIONS.map((p) => (
                  <option key={p} value={p}>
                    {PRIORITY_LABEL[p]}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid gap-1.5">
              <Label className="text-[13px] font-medium">Date &amp; time</Label>
              <DateTimeField value={eventDate} onChange={setEventDate} />
            </div>
          </div>
          {error && <p className="text-xs text-destructive">{error}</p>}
          <DialogFooter className="mt-2">
            <DialogClose render={<Button type="button" variant="outline" />}>
              Cancel
            </DialogClose>
            <Button type="submit" disabled={pending}>
              {pending ? "Saving…" : event ? "Save changes" : "Create event"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function DeleteEventButton({
  title,
  onConfirm,
}: {
  title: string
  onConfirm: () => void
}) {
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

export function PortalEvents() {
  const { session } = useAuth()
  const { events, loading, error, fetchEvents, createEvent, editEvent, deleteEvent } =
    usePortalEvents()
  const [staffNames, setStaffNames] = useState<Record<string, string>>({})
  const [formOpen, setFormOpen] = useState(false)
  const [editingEvent, setEditingEvent] = useState<FerraEvent | null>(null)
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined)

  const permissions =
    session?.type === "staff" ? session.profile.permissions : []
  const canCreate = permissions.includes("event.create")
  const canEdit = permissions.includes("event.edit")
  const canDelete = permissions.includes("event.delete")

  useEffect(() => {
    fetchEvents()
  }, [fetchEvents])

  useEffect(() => {
    fetch("/api/portal/users")
      .then((r) => (r.ok ? r.json() : []))
      .then((staff: { id: string; first_name: string; last_name: string }[]) => {
        setStaffNames(
          Object.fromEntries(
            staff.map((s) => [s.id, `${s.first_name} ${s.last_name}`])
          )
        )
      })
      .catch(() => {})
    // Only once, on mount — a static lookup table for display purposes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const openCreate = () => {
    setEditingEvent(null)
    setFormOpen(true)
  }

  const openEdit = (event: FerraEvent) => {
    setEditingEvent(event)
    setFormOpen(true)
  }

  const handleSubmit = async (dto: {
    title: string
    description: string
    priority: EventPriority
    event_date: string
  }) => {
    if (editingEvent) await editEvent(editingEvent.id, dto)
    else await createEvent(dto)
  }

  const sortedEvents = useMemo(
    () =>
      [...events].sort(
        (a, b) =>
          new Date(b.event_date).getTime() - new Date(a.event_date).getTime()
      ),
    [events]
  )

  const visibleEvents = useMemo(
    () =>
      selectedDate
        ? sortedEvents.filter((e) =>
            isSameDay(new Date(e.event_date), selectedDate)
          )
        : sortedEvents,
    [sortedEvents, selectedDate]
  )

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        eyebrow="Admin"
        title="Events"
        description="A log of notable events across the company — outages, drills, releases, anything worth a record."
        action={
          canCreate && (
            <Button type="button" onClick={openCreate}>
              <Plus className="h-4 w-4" />
              New event
            </Button>
          )
        }
      />

      <div className="rounded-xl border border-[rgba(var(--ink),.12)] bg-[var(--fx-bg)] p-4">
        <PortalEventsCalendar
          events={sortedEvents}
          onSelectEvent={(event) => canEdit && openEdit(event)}
          onSelectDate={(date) =>
            setSelectedDate((prev) =>
              prev && isSameDay(date, prev) ? undefined : date
            )
          }
        />
        {selectedDate && (
          <button
            type="button"
            onClick={() => setSelectedDate(undefined)}
            className="mt-3 text-[12px] font-medium text-[var(--fx-accent)] hover:underline"
          >
            Clear date filter — showing{" "}
            {selectedDate.toLocaleDateString(undefined, {
              month: "short",
              day: "numeric",
            })}{" "}
            only
          </button>
        )}
      </div>

      {error && <p className="text-xs text-destructive">{error}</p>}

      {loading ? (
        <p className="text-[15px] text-[rgba(var(--ink),.65)]">Loading…</p>
      ) : visibleEvents.length === 0 ? (
        <p className="text-[15px] text-[rgba(var(--ink),.65)]">
          {selectedDate ? "No events on this date." : "No events yet."}
        </p>
      ) : (
        <div className="flex flex-col gap-2">
          {visibleEvents.map((event) => (
            <div
              key={event.id}
              className="rounded-xl border border-[rgba(var(--ink),.12)] bg-[var(--fx-bg)] px-5 py-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-[14px] font-medium text-[var(--fx-text)]">
                      {event.title}
                    </p>
                    <StatusBadge
                      label={PRIORITY_LABEL[event.priority]}
                      tone={PRIORITY_TONE[event.priority]}
                    />
                  </div>
                  <p className="mt-1 text-[13px] text-[rgba(var(--ink),.65)]">
                    {event.description}
                  </p>
                  <p className="mt-1.5 text-[12px] text-[rgba(var(--ink),.5)]">
                    {formatDateTime(event.event_date)}
                    {" · "}
                    {staffNames[event.initiator] ?? "Unknown staff"}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  {canEdit && (
                    <button
                      type="button"
                      aria-label={`Edit ${event.title}`}
                      title="Edit"
                      onClick={() => openEdit(event)}
                      className="flex h-8 w-8 items-center justify-center rounded-full text-[rgba(var(--ink),.5)] transition-colors hover:bg-[rgba(var(--ink),.07)] hover:text-[var(--fx-text)]"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                  )}
                  {canDelete && (
                    <DeleteEventButton
                      title={event.title}
                      onConfirm={() => deleteEvent(event.id)}
                    />
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <EventFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        event={editingEvent}
        onSubmit={handleSubmit}
      />
    </div>
  )
}
