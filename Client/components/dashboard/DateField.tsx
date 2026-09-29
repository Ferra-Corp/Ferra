"use client"

import { useState } from "react"
import { CalendarIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"

function pad(n: number): string {
  return String(n).padStart(2, "0")
}

export function toDateOnly(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

// A Calendar+Popover date-only picker for plain DATE columns (no time
// component) — parses/formats as local time throughout so a picked day
// never shifts across a UTC boundary.
export function DateField({
  value,
  onChange,
}: {
  value: string
  onChange: (dateOnly: string) => void
}) {
  const [open, setOpen] = useState(false)
  const dateObj = value ? new Date(`${value}T00:00:00`) : undefined

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <Button
            type="button"
            variant="outline"
            className="w-full justify-start gap-2 font-normal"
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
        <Calendar
          mode="single"
          selected={dateObj}
          onSelect={(date) => {
            if (!date) return
            onChange(toDateOnly(date))
            setOpen(false)
          }}
        />
      </PopoverContent>
    </Popover>
  )
}
