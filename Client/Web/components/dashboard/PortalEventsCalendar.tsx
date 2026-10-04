"use client"

import { useMemo, useState } from "react"
import {
  Calendar as BigCalendar,
  dateFnsLocalizer,
  type Event as RBCEvent,
} from "react-big-calendar"
import { format, getDay, parse, startOfWeek } from "date-fns"
import { enUS } from "date-fns/locale"
import "./PortalEventsCalendar.css"
import type { EventPriority, FerraEvent } from "@/_lib/Types/event.types"

const locales = { "en-US": enUS }

const localizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek: () => startOfWeek(new Date()),
  getDay,
  locales,
})

const PRIORITY_COLOR: Record<EventPriority, string> = {
  negligible: "#22c55e",
  low: "#22c55e",
  moderate: "#5980a6",
  high: "#f59e0b",
  critical: "#ef4444",
}

type CalendarEvent = RBCEvent & { resource: FerraEvent }

export function PortalEventsCalendar({
  events,
  onSelectEvent,
  onSelectDate,
}: {
  events: FerraEvent[]
  onSelectEvent: (event: FerraEvent) => void
  onSelectDate: (date: Date) => void
}) {
  const calendarEvents = useMemo<CalendarEvent[]>(
    () =>
      events.map((e) => {
        const start = new Date(e.event_date)

        return { title: e.title, start, end: start, resource: e }
      }),
    [events]
  )

  // react-big-calendar manages `date` itself via the `uncontrollable` HOC when
  // it isn't passed explicitly, mapping it to `onNavigate` — that legacy
  // state-management pattern doesn't reliably drive re-renders here, so the
  // Today/Back/Next toolbar buttons appear to do nothing. Controlling `date`
  // directly bypasses that and makes navigation actually work.
  const [date, setDate] = useState(new Date())

  return (
    <div className="ferra-rbc" style={{ height: 600 }}>
      <BigCalendar
        localizer={localizer}
        events={calendarEvents}
        startAccessor="start"
        endAccessor="end"
        views={["month"]}
        date={date}
        onNavigate={setDate}
        style={{ height: "100%" }}
        popup
        selectable
        onSelectEvent={(event) =>
          onSelectEvent((event as CalendarEvent).resource)
        }
        onSelectSlot={(slotInfo) => onSelectDate(slotInfo.start)}
        eventPropGetter={(event) => {
          const priority = (event as CalendarEvent).resource.priority as EventPriority

          return { style: { backgroundColor: PRIORITY_COLOR[priority], color: "#fff" } }
        }}
      />
    </div>
  )
}
