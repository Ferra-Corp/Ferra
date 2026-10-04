"use client"

import { useState, type FormEvent } from "react"
import { Pencil } from "lucide-react"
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
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { useClientProfile } from "@/_lib/Contexts/ClientProfileContext"
import type { Client } from "@/_lib/Types/client.types"

export function EditProfileModal({ profile }: { profile: Client }) {
  const { updateProfile } = useClientProfile()
  const [open, setOpen] = useState(false)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    const company_name = String(data.get("company_name") ?? "").trim()
    const contact_name = String(data.get("contact_name") ?? "").trim()
    const email = String(data.get("email") ?? "").trim()
    const phone_number = String(data.get("phone_number") ?? "").trim()

    setPending(true)
    setError(null)
    try {
      await updateProfile({
        company_name,
        contact_name,
        email,
        phone_number,
      })
      setOpen(false)
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not update your profile."
      )
    } finally {
      setPending(false)
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next)
        if (next) setError(null)
      }}
    >
      <DialogTrigger
        render={
          <button
            type="button"
            aria-label="Edit profile"
            className="rounded-sm p-1.5 text-[rgba(var(--ink),.55)] transition-colors hover:bg-[rgba(var(--ink),.07)] hover:text-[var(--fx-text)]"
          />
        }
      >
        <Pencil className="h-4 w-4" />
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit profile</DialogTitle>
          <DialogDescription>
            Update your company and contact details.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={onSubmit} className="flex flex-col gap-4">
          <div className="grid gap-1.5">
            <Label htmlFor="company_name" className="text-[13px] font-medium">
              Company
            </Label>
            <Input
              id="company_name"
              name="company_name"
              defaultValue={profile.company_name}
              required
            />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="contact_name" className="text-[13px] font-medium">
              Contact name
            </Label>
            <Input
              id="contact_name"
              name="contact_name"
              defaultValue={profile.contact_name}
              required
            />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="email" className="text-[13px] font-medium">
              Email
            </Label>
            <Input
              id="email"
              name="email"
              type="email"
              defaultValue={profile.email}
              required
            />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="phone_number" className="text-[13px] font-medium">
              Phone number
            </Label>
            <Input
              id="phone_number"
              name="phone_number"
              defaultValue={profile.phone_number ?? ""}
            />
          </div>
          {error && <p className="text-xs text-destructive">{error}</p>}
          <DialogFooter>
            <DialogClose
              render={
                <Button type="button" variant="outline">
                  Cancel
                </Button>
              }
            />
            <Button type="submit" disabled={pending}>
              {pending ? "Saving…" : "Save changes"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
