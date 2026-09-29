"use client"

import { useEffect, useState, type FormEvent } from "react"
import { Pencil, Plus, Trash2 } from "lucide-react"
import { usePortalCurrency } from "@/_lib/Contexts/PortalCurrencyContext"
import { useAuth } from "@/_lib/Contexts/AuthContext"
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
import type { Currency } from "@/_lib/Types/currency.types"

function sortCurrencies(currencies: Currency[]): Currency[] {
  return [...currencies].sort(
    (a, b) => a.sort_order - b.sort_order || a.code.localeCompare(b.code)
  )
}

function CurrencyFormDialog({
  open,
  onOpenChange,
  currency,
  onSubmit,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  currency: Currency | null
  onSubmit: (dto: {
    code: string
    symbol: string
    name: string
    decimal_places: number
    sort_order: number
    is_active: boolean
  }) => Promise<void>
}) {
  const [code, setCode] = useState("")
  const [symbol, setSymbol] = useState("")
  const [name, setName] = useState("")
  const [decimalPlaces, setDecimalPlaces] = useState("2")
  const [sortOrder, setSortOrder] = useState("0")
  const [isActive, setIsActive] = useState(true)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!open) return

    setCode(currency?.code ?? "")
    setSymbol(currency?.symbol ?? "")
    setName(currency?.name ?? "")
    setDecimalPlaces(currency?.decimal_places?.toString() ?? "2")
    setSortOrder(currency?.sort_order?.toString() ?? "0")
    setIsActive(currency?.is_active ?? true)
    setError(null)
  }, [open, currency])

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!currency && !/^[A-Za-z]{3}$/.test(code))
      return setError("Code must be exactly 3 letters, e.g. USD.")
    if (!symbol.trim()) return setError("Symbol is required.")
    if (!name.trim()) return setError("Name is required.")

    setError(null)
    setPending(true)
    try {
      await onSubmit({
        code: code.toUpperCase(),
        symbol: symbol.trim(),
        name: name.trim(),
        decimal_places: Number(decimalPlaces) || 0,
        sort_order: Number(sortOrder) || 0,
        is_active: isActive,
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
          <DialogTitle>{currency ? "Edit currency" : "Add currency"}</DialogTitle>
          <DialogDescription>
            {currency
              ? "Update this currency's display details."
              : "Add a new currency code for use across the app."}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="flex flex-col gap-3">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="grid gap-1.5">
              <Label htmlFor="currency-code" className="text-[13px] font-medium">
                Code
              </Label>
              <Input
                id="currency-code"
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                placeholder="USD"
                maxLength={3}
                disabled={!!currency}
                className="font-mono uppercase"
              />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="currency-symbol" className="text-[13px] font-medium">
                Symbol
              </Label>
              <Input
                id="currency-symbol"
                value={symbol}
                onChange={(e) => setSymbol(e.target.value)}
                placeholder="$"
              />
            </div>
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="currency-name" className="text-[13px] font-medium">
              Name
            </Label>
            <Input
              id="currency-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="US Dollar"
            />
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="grid gap-1.5">
              <Label htmlFor="currency-decimals" className="text-[13px] font-medium">
                Decimal places
              </Label>
              <Input
                id="currency-decimals"
                type="number"
                min={0}
                max={6}
                value={decimalPlaces}
                onChange={(e) => setDecimalPlaces(e.target.value)}
              />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="currency-order" className="text-[13px] font-medium">
                Sort order
              </Label>
              <Input
                id="currency-order"
                type="number"
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
              />
            </div>
          </div>
          <label className="flex items-center gap-2 text-[13px] font-medium">
            <Checkbox
              checked={isActive}
              onCheckedChange={(checked) => setIsActive(checked === true)}
            />
            Active
          </label>
          {error && <p className="text-xs text-destructive">{error}</p>}
          <DialogFooter className="mt-2">
            <DialogClose render={<Button type="button" variant="outline" />}>
              Cancel
            </DialogClose>
            <Button type="submit" disabled={pending}>
              {pending ? "Saving…" : currency ? "Save changes" : "Add currency"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function DeleteCurrencyButton({
  code,
  onConfirm,
}: {
  code: string
  onConfirm: () => void
}) {
  const [open, setOpen] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const confirm = async () => {
    setError(null)
    try {
      await onConfirm()
      setOpen(false)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete.")
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <button
            type="button"
            aria-label={`Delete ${code}`}
            title="Delete"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[rgba(var(--ink),.5)] transition-colors hover:bg-destructive/10 hover:text-destructive"
          />
        }
      >
        <Trash2 className="h-4 w-4" />
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Delete “{code}”?</DialogTitle>
          <DialogDescription>
            Currencies referenced by billing, invoices, or exchange rates can’t
            be deleted.
          </DialogDescription>
        </DialogHeader>
        {error && <p className="text-xs text-destructive">{error}</p>}
        <DialogFooter>
          <DialogClose render={<Button type="button" variant="outline" />}>
            Cancel
          </DialogClose>
          <Button type="button" variant="destructive" onClick={confirm}>
            Delete
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export function PortalCurrencies() {
  const { session } = useAuth()
  const { currencies, loading, error, fetchCurrencies, createCurrency, updateCurrency, deleteCurrency } =
    usePortalCurrency()
  const [formOpen, setFormOpen] = useState(false)
  const [editingCurrency, setEditingCurrency] = useState<Currency | null>(null)

  const permissions =
    session?.type === "staff" ? session.profile.permissions : []
  const canManage = permissions.includes("currency.manage")

  useEffect(() => {
    fetchCurrencies()
  }, [fetchCurrencies])

  const openCreate = () => {
    setEditingCurrency(null)
    setFormOpen(true)
  }

  const openEdit = (currency: Currency) => {
    setEditingCurrency(currency)
    setFormOpen(true)
  }

  const handleSubmit = async (dto: {
    code: string
    symbol: string
    name: string
    decimal_places: number
    sort_order: number
    is_active: boolean
  }) => {
    if (editingCurrency) {
      const { code, ...rest } = dto
      await updateCurrency(editingCurrency.code, rest)
    } else {
      await createCurrency(dto)
    }
  }

  const sorted = sortCurrencies(currencies)

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        eyebrow="Finance"
        title="Currencies"
        description="Currency codes available across billing, invoices, and exchange rates."
        action={
          canManage && (
            <Button type="button" onClick={openCreate}>
              <Plus className="h-4 w-4" />
              Add currency
            </Button>
          )
        }
      />

      {error && <p className="text-xs text-destructive">{error}</p>}

      {loading ? (
        <p className="text-[15px] text-[rgba(var(--ink),.65)]">Loading…</p>
      ) : sorted.length === 0 ? (
        <p className="text-[15px] text-[rgba(var(--ink),.65)]">
          No currencies yet.
        </p>
      ) : (
        <div className="flex flex-col gap-2">
          {sorted.map((currency) => (
            <div
              key={currency.code}
              className="flex flex-col gap-3 rounded-xl border border-[rgba(var(--ink),.12)] bg-[var(--fx-bg)] px-5 py-4 sm:flex-row sm:items-center sm:gap-4"
            >
              <div className="flex min-w-0 items-center gap-4 sm:flex-1">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--fx-tint)] font-mono text-[13px] font-semibold text-[var(--fx-deep)]">
                  {currency.symbol}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[14px] font-medium text-[var(--fx-text)]">
                    <span className="font-mono">{currency.code}</span> —{" "}
                    {currency.name}
                  </p>
                  <p className="mt-0.5 text-[12px] text-[rgba(var(--ink),.5)]">
                    {currency.decimal_places} decimal places · sort {currency.sort_order}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-3 sm:flex-nowrap sm:gap-4">
                <StatusBadge
                  label={currency.is_active ? "Active" : "Inactive"}
                  tone={currency.is_active ? "positive" : "neutral"}
                />
                {canManage && (
                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      aria-label={`Edit ${currency.code}`}
                      title="Edit"
                      onClick={() => openEdit(currency)}
                      className="flex h-8 w-8 items-center justify-center rounded-full text-[rgba(var(--ink),.5)] transition-colors hover:bg-[rgba(var(--ink),.07)] hover:text-[var(--fx-text)]"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <DeleteCurrencyButton
                      code={currency.code}
                      onConfirm={() => deleteCurrency(currency.code)}
                    />
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <CurrencyFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        currency={editingCurrency}
        onSubmit={handleSubmit}
      />
    </div>
  )
}
