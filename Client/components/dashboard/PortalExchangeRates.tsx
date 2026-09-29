"use client"

import { useEffect, useState, type FormEvent } from "react"
import { ArrowRight, Pencil, Plus, Trash2 } from "lucide-react"
import { usePortalExchangeRates } from "@/_lib/Contexts/PortalExchangeRatesContext"
import { usePortalCurrency } from "@/_lib/Contexts/PortalCurrencyContext"
import { useAuth } from "@/_lib/Contexts/AuthContext"
import { useSocket } from "@/_lib/Contexts/SocketContext"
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
import { DateField, toDateOnly } from "./DateField"
import type { ExchangeRate } from "@/_lib/Types/exchange-rate.types"

function RateFormDialog({
  open,
  onOpenChange,
  rate,
  currencyCodes,
  onSubmit,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  rate: ExchangeRate | null
  currencyCodes: string[]
  onSubmit: (dto: {
    base_currency: string
    target_currency: string
    rate: string
    source: string
    rate_date: string
  }) => Promise<void>
}) {
  const [baseCurrency, setBaseCurrency] = useState("")
  const [targetCurrency, setTargetCurrency] = useState("")
  const [rateValue, setRateValue] = useState("")
  const [source, setSource] = useState("")
  const [rateDate, setRateDate] = useState("")
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!open) return

    setBaseCurrency(rate?.base_currency ?? currencyCodes[0] ?? "")
    setTargetCurrency(rate?.target_currency ?? currencyCodes[1] ?? currencyCodes[0] ?? "")
    setRateValue(rate?.rate ?? "")
    setSource(rate?.source ?? "")
    setRateDate(rate?.rate_date?.slice(0, 10) ?? toDateOnly(new Date()))
    setError(null)
  }, [open, rate, currencyCodes])

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!baseCurrency || !targetCurrency)
      return setError("Both currencies are required.")
    if (baseCurrency === targetCurrency)
      return setError("Base and target currency must be different.")
    if (!rateValue || Number(rateValue) <= 0)
      return setError("Enter a valid positive rate.")
    if (!source.trim()) return setError("Source is required.")

    setError(null)
    setPending(true)
    try {
      await onSubmit({
        base_currency: baseCurrency,
        target_currency: targetCurrency,
        rate: rateValue,
        source: source.trim(),
        rate_date: rateDate,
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
          <DialogTitle>{rate ? "Edit exchange rate" : "Add exchange rate"}</DialogTitle>
          <DialogDescription>
            {rate
              ? "Update the rate or its source."
              : "Record a new currency conversion rate."}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="flex flex-col gap-3">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="grid gap-1.5">
              <Label htmlFor="rate-base" className="text-[13px] font-medium">
                Base currency
              </Label>
              <select
                id="rate-base"
                value={baseCurrency}
                onChange={(e) => setBaseCurrency(e.target.value)}
                disabled={!!rate}
                className="h-8 min-w-0 max-w-[220px] truncate rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                {currencyCodes.map((code) => (
                  <option key={code} value={code}>
                    {code}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="rate-target" className="text-[13px] font-medium">
                Target currency
              </Label>
              <select
                id="rate-target"
                value={targetCurrency}
                onChange={(e) => setTargetCurrency(e.target.value)}
                disabled={!!rate}
                className="h-8 min-w-0 max-w-[220px] truncate rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                {currencyCodes.map((code) => (
                  <option key={code} value={code}>
                    {code}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="grid gap-1.5">
              <Label htmlFor="rate-value" className="text-[13px] font-medium">
                Rate
              </Label>
              <Input
                id="rate-value"
                type="number"
                step="any"
                min="0"
                value={rateValue}
                onChange={(e) => setRateValue(e.target.value)}
                placeholder="129.45"
              />
            </div>
            <div className="grid gap-1.5">
              <Label className="text-[13px] font-medium">Rate date</Label>
              <DateField value={rateDate} onChange={setRateDate} />
            </div>
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="rate-source" className="text-[13px] font-medium">
              Source
            </Label>
            <Input
              id="rate-source"
              value={source}
              onChange={(e) => setSource(e.target.value)}
              placeholder="Central Bank of Kenya"
            />
          </div>
          {error && <p className="text-xs text-destructive">{error}</p>}
          <DialogFooter className="mt-2">
            <DialogClose render={<Button type="button" variant="outline" />}>
              Cancel
            </DialogClose>
            <Button type="submit" disabled={pending}>
              {pending ? "Saving…" : rate ? "Save changes" : "Add rate"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function DeleteRateButton({ onConfirm }: { onConfirm: () => void }) {
  const [open, setOpen] = useState(false)

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <button
            type="button"
            aria-label="Delete exchange rate"
            title="Delete"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[rgba(var(--ink),.5)] transition-colors hover:bg-destructive/10 hover:text-destructive"
          />
        }
      >
        <Trash2 className="h-4 w-4" />
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Delete this exchange rate?</DialogTitle>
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

export function PortalExchangeRates() {
  const { session } = useAuth()
  const {
    exchangeRates,
    loading,
    error,
    fetchExchangeRates,
    createExchangeRate,
    updateExchangeRate,
    deleteExchangeRate,
  } = usePortalExchangeRates()
  const { currencies, fetchCurrencies } = usePortalCurrency()
  const { socket } = useSocket()
  const [formOpen, setFormOpen] = useState(false)
  const [editingRate, setEditingRate] = useState<ExchangeRate | null>(null)
  const [live, setLive] = useState(false)
  const [justSynced, setJustSynced] = useState(false)

  const permissions =
    session?.type === "staff" ? session.profile.permissions : []
  const canManage = permissions.includes("exchange_rate.manage")

  useEffect(() => {
    fetchExchangeRates()
    fetchCurrencies()
  }, [fetchExchangeRates, fetchCurrencies])

  // The backend's daily sync broadcasts a plain signal (rates are already
  // public data, no payload needed) — just refetch when it fires.
  useEffect(() => {
    if (!socket) return

    const handleConnect = () => setLive(true)
    const handleDisconnect = () => setLive(false)
    const handleUpdate = () => {
      fetchExchangeRates()
      setJustSynced(true)
      setTimeout(() => setJustSynced(false), 4000)
    }

    socket.on("connect", handleConnect)
    socket.on("disconnect", handleDisconnect)
    socket.on("exchange-rates:updated", handleUpdate)
    if (socket.connected) setLive(true)

    return () => {
      socket.off("connect", handleConnect)
      socket.off("disconnect", handleDisconnect)
      socket.off("exchange-rates:updated", handleUpdate)
    }
  }, [socket, fetchExchangeRates])

  const openCreate = () => {
    setEditingRate(null)
    setFormOpen(true)
  }

  const openEdit = (rate: ExchangeRate) => {
    setEditingRate(rate)
    setFormOpen(true)
  }

  const handleSubmit = async (dto: {
    base_currency: string
    target_currency: string
    rate: string
    source: string
    rate_date: string
  }) => {
    if (editingRate)
      await updateExchangeRate(editingRate.id, { rate: dto.rate, source: dto.source })
    else await createExchangeRate(dto)
  }

  const sorted = [...exchangeRates].sort(
    (a, b) => new Date(b.rate_date).getTime() - new Date(a.rate_date).getTime()
  )
  const currencyCodes = currencies.map((c) => c.code)

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        eyebrow="Finance"
        title="Exchange Rates"
        description="Recorded currency conversion rates, most recent first."
        action={
          canManage &&
          currencyCodes.length >= 2 && (
            <Button type="button" onClick={openCreate}>
              <Plus className="h-4 w-4" />
              Add rate
            </Button>
          )
        }
      />

      {live && (
        <span className="flex items-center gap-1.5 text-[12px] text-[rgba(var(--ink),.55)]">
          <span
            className={`h-1.5 w-1.5 rounded-full ${justSynced ? "bg-[var(--fx-accent)]" : "bg-[#22c55e]"}`}
          />
          {justSynced ? "Just synced from the exchange rate API" : "Live"}
        </span>
      )}

      {error && <p className="text-xs text-destructive">{error}</p>}
      {canManage && currencyCodes.length < 2 && (
        <p className="text-[13px] text-[rgba(var(--ink),.55)]">
          Add at least two currencies before recording an exchange rate.
        </p>
      )}

      {loading ? (
        <p className="text-[15px] text-[rgba(var(--ink),.65)]">Loading…</p>
      ) : sorted.length === 0 ? (
        <p className="text-[15px] text-[rgba(var(--ink),.65)]">
          No exchange rates yet.
        </p>
      ) : (
        <div className="flex flex-col gap-2">
          {sorted.map((rate) => (
            <div
              key={rate.id}
              className="flex flex-col gap-3 rounded-xl border border-[rgba(var(--ink),.12)] bg-[var(--fx-bg)] px-5 py-4 sm:flex-row sm:items-center sm:gap-4"
            >
              <div className="flex min-w-0 flex-wrap items-center gap-x-4 gap-y-1 sm:flex-1 sm:flex-nowrap">
                <span className="flex items-center gap-1.5 font-mono text-[14px] font-medium text-[var(--fx-text)]">
                  {rate.base_currency}
                  <ArrowRight className="h-3.5 w-3.5 text-[rgba(var(--ink),.4)]" />
                  {rate.target_currency}
                </span>
                <span className="text-[14px] font-semibold text-[var(--fx-text)]">
                  {Number(rate.rate).toFixed(4)}
                </span>
                <span className="truncate text-[13px] text-[rgba(var(--ink),.55)]">
                  {rate.source}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-3 sm:flex-nowrap sm:gap-4">
                <span className="shrink-0 text-[12px] text-[rgba(var(--ink),.5)]">
                  {formatDate(rate.rate_date)}
                </span>
                {canManage && (
                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      aria-label="Edit exchange rate"
                      title="Edit"
                      onClick={() => openEdit(rate)}
                      className="flex h-8 w-8 items-center justify-center rounded-full text-[rgba(var(--ink),.5)] transition-colors hover:bg-[rgba(var(--ink),.07)] hover:text-[var(--fx-text)]"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <DeleteRateButton onConfirm={() => deleteExchangeRate(rate.id)} />
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <RateFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        rate={editingRate}
        currencyCodes={currencyCodes}
        onSubmit={handleSubmit}
      />
    </div>
  )
}
