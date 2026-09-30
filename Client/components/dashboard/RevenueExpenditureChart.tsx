"use client"

import { useMemo } from "react"
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"
import type { Billing } from "@/_lib/Types/billing.types"
import type { ExchangeRate } from "@/_lib/Types/exchange-rate.types"
import {
  buildRateMap,
  convertToReportingCurrency,
  REPORTING_CURRENCY,
} from "./financeMath"

const REVENUE_COLOR = "#22c55e"
const EXPENDITURE_COLOR = "#ef4444"

function monthKey(dateString: string): string {
  return dateString.slice(0, 7)
}

function monthLabel(key: string): string {
  const [year, month] = key.split("-")
  return new Date(Number(year), Number(month) - 1, 1).toLocaleDateString(
    undefined,
    {
      month: "short",
      year: "2-digit",
    }
  )
}

export function RevenueExpenditureChart({
  billings,
  exchangeRates,
}: {
  billings: Billing[]
  exchangeRates: ExchangeRate[]
}) {
  const rateMap = useMemo(() => buildRateMap(exchangeRates), [exchangeRates])

  const { chartData, skippedCount } = useMemo(() => {
    const byMonth = new Map<string, { revenue: number; expenditure: number }>()
    let skipped = 0

    for (const entry of billings) {
      const converted = convertToReportingCurrency(
        entry.amount,
        entry.currency,
        rateMap
      )

      if (converted == null) {
        skipped++
        continue
      }

      const key = monthKey(entry.entry_date),
        row = byMonth.get(key) ?? { revenue: 0, expenditure: 0 }

      if (entry.type === "revenue") row.revenue += converted
      else row.expenditure += converted

      byMonth.set(key, row)
    }

    const sorted = Array.from(byMonth.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([key, totals]) => ({ month: monthLabel(key), ...totals }))

    return { chartData: sorted, skippedCount: skipped }
  }, [billings, rateMap])

  return (
    <div className="rounded-xl border border-[rgba(var(--ink),.12)] bg-(--fx-bg) p-6">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-(--fx-text)">
          Revenue vs expenditure
        </h2>
        <span className="text-[12px] text-[rgba(var(--ink),.5)]">
          In {REPORTING_CURRENCY}
        </span>
      </div>

      {skippedCount > 0 && (
        <p className="mt-1 text-[12px] text-[rgba(var(--ink),.5)]">
          {skippedCount} entr{skippedCount === 1 ? "y" : "ies"} excluded — no
          exchange rate available for its currency yet.
        </p>
      )}

      <div className="mt-4 h-70">
        {chartData.length > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              margin={{ top: 4, right: 8, left: 8, bottom: 0 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="rgba(var(--ink),.08)"
              />
              <XAxis
                dataKey="month"
                stroke="rgba(var(--ink),.4)"
                fontSize={11}
                tickLine={false}
              />
              <YAxis
                stroke="rgba(var(--ink),.4)"
                fontSize={11}
                tickLine={false}
                width={56}
                tickFormatter={(value) => Number(value).toLocaleString()}
              />
              <Tooltip
                formatter={(value, name) => [
                  `${Number(value).toLocaleString(undefined, { maximumFractionDigits: 0 })} ${REPORTING_CURRENCY}`,
                  name,
                ]}
                contentStyle={{
                  background: "var(--fx-bg)",
                  border: "1px solid rgba(var(--ink),.12)",
                  borderRadius: 8,
                  fontSize: 12,
                }}
              />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Bar
                dataKey="revenue"
                name="Revenue"
                fill={REVENUE_COLOR}
                radius={[4, 4, 0, 0]}
              />
              <Bar
                dataKey="expenditure"
                name="Expenditure"
                fill={EXPENDITURE_COLOR}
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <p className="text-[13px] text-[rgba(var(--ink),.5)]">
            No billing entries yet.
          </p>
        )}
      </div>
    </div>
  )
}
