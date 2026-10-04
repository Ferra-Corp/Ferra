"use client"

import { useEffect, useState, type FormEvent } from "react"
import { Pencil, Trash2 } from "lucide-react"
import { useAuth } from "@/_lib/Contexts/AuthContext"
import { usePortalSettings } from "@/_lib/Contexts/PortalSettingsContext"
import { formatDateTime } from "@/lib/utils"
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
import type { SiteSetting } from "@/_lib/Types/setting.types"

const textareaClass =
  "w-full min-w-0 resize-y rounded-lg border border-input bg-transparent px-2.5 py-1.5 text-[13px] leading-relaxed transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"

function DeleteSettingButton({
  settingKey,
  onConfirm,
}: {
  settingKey: string
  onConfirm: () => void
}) {
  const [open, setOpen] = useState(false)

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <button
            type="button"
            aria-label={`Delete ${settingKey}`}
            title="Delete"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[rgba(var(--ink),.5)] transition-colors hover:bg-destructive/10 hover:text-destructive"
          />
        }
      >
        <Trash2 className="h-4 w-4" />
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Delete “{settingKey}”?</DialogTitle>
          <DialogDescription>
            This removes the setting entirely — anything reading it publicly
            will get nothing back. This can’t be undone.
          </DialogDescription>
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

function SettingRow({
  setting,
  canManage,
  onSave,
  onDelete,
}: {
  setting: SiteSetting
  canManage: boolean
  onSave: (value: string) => Promise<void>
  onDelete: () => Promise<void>
}) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(setting.value)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const save = async () => {
    setSaving(true)
    setError(null)
    try {
      await onSave(draft)
      setEditing(false)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save.")
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="rounded-xl border border-[rgba(var(--ink),.12)] bg-[var(--fx-bg)] px-5 py-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="font-mono text-[13px] font-medium text-[var(--fx-text)]">
            {setting.key}
          </p>
          <p className="mt-0.5 text-[11px] text-[rgba(var(--ink),.5)]">
            {setting.updated_at
              ? `Updated ${formatDateTime(setting.updated_at)}`
              : `Created ${formatDateTime(setting.created_at)}`}
          </p>
        </div>
        {canManage && (
          <div className="flex shrink-0 items-center gap-1">
            {!editing && (
              <button
                type="button"
                aria-label={`Edit ${setting.key}`}
                title="Edit"
                onClick={() => setEditing(true)}
                className="flex h-8 w-8 items-center justify-center rounded-full text-[rgba(var(--ink),.5)] transition-colors hover:bg-[rgba(var(--ink),.07)] hover:text-[var(--fx-text)]"
              >
                <Pencil className="h-4 w-4" />
              </button>
            )}
            <DeleteSettingButton settingKey={setting.key} onConfirm={onDelete} />
          </div>
        )}
      </div>

      {editing && canManage ? (
        <div className="mt-3 flex flex-col gap-2">
          <textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            rows={3}
            className={textareaClass}
            autoFocus
          />
          {error && <p className="text-xs text-destructive">{error}</p>}
          <div className="flex gap-2">
            <Button type="button" size="sm" disabled={saving} onClick={save}>
              {saving ? "Saving…" : "Save"}
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={saving}
              onClick={() => {
                setDraft(setting.value)
                setEditing(false)
                setError(null)
              }}
            >
              Cancel
            </Button>
          </div>
        </div>
      ) : (
        <p className="mt-2 px-1 text-[13px] break-words whitespace-pre-wrap text-[rgba(var(--ink),.75)]">
          {setting.value || (
            <span className="text-[rgba(var(--ink),.4)] italic">Empty</span>
          )}
        </p>
      )}
    </div>
  )
}

function AddSettingForm({
  onAdd,
}: {
  onAdd: (key: string, value: string) => Promise<void>
}) {
  const [key, setKey] = useState("")
  const [value, setValue] = useState("")
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!key.trim()) return setError("Key is required.")
    setError(null)
    setPending(true)
    try {
      await onAdd(key.trim(), value)
      setKey("")
      setValue("")
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not add setting.")
    } finally {
      setPending(false)
    }
  }

  return (
    <form
      onSubmit={onSubmit}
      className="rounded-xl border border-[rgba(var(--ink),.12)] bg-[var(--fx-bg)] p-6"
    >
      <h2 className="text-lg font-semibold text-[var(--fx-text)]">
        Add a setting
      </h2>
      <p className="mt-1 text-[13px] text-[rgba(var(--ink),.6)]">
        Settings are readable publicly by anyone — don't store secrets here.
      </p>
      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-[220px_1fr]">
        <div className="grid gap-1.5">
          <Label htmlFor="setting-key" className="text-[13px] font-medium">
            Key
          </Label>
          <Input
            id="setting-key"
            value={key}
            onChange={(e) => setKey(e.target.value)}
            placeholder="support_email"
          />
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="setting-value" className="text-[13px] font-medium">
            Value
          </Label>
          <textarea
            id="setting-value"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            rows={1}
            className={textareaClass}
          />
        </div>
      </div>
      {error && <p className="mt-2 text-xs text-destructive">{error}</p>}
      <Button type="submit" size="sm" className="mt-4" disabled={pending}>
        {pending ? "Adding…" : "Add setting"}
      </Button>
    </form>
  )
}

export function PortalSiteSettings() {
  const { session } = useAuth()
  const { settings, loading, error, fetchSettings, upsertSetting, deleteSetting } =
    usePortalSettings()

  const permissions = session?.type === "staff" ? session.profile.permissions : []
  const canManage = permissions.includes("settings.manage")

  useEffect(() => {
    fetchSettings()
  }, [fetchSettings])

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        eyebrow="Admin"
        title="Site Settings"
        description="Free-form key/value configuration — the value shown publicly to anyone who reads it."
      />

      {canManage && (
        <AddSettingForm
          onAdd={(key, value) => upsertSetting(key, value).then(() => {})}
        />
      )}

      {error && <p className="text-xs text-destructive">{error}</p>}

      {loading ? (
        <p className="text-[15px] text-[rgba(var(--ink),.65)]">Loading…</p>
      ) : settings.length === 0 ? (
        <p className="text-[15px] text-[rgba(var(--ink),.65)]">
          No settings yet.
        </p>
      ) : (
        <div className="flex flex-col gap-2">
          {settings.map((setting) => (
            <SettingRow
              key={setting.key}
              setting={setting}
              canManage={canManage}
              onSave={(value) => upsertSetting(setting.key, value).then(() => {})}
              onDelete={() => deleteSetting(setting.key)}
            />
          ))}
        </div>
      )}
    </div>
  )
}
