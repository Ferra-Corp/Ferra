"use client"

import { useEffect, useMemo, useState } from "react"
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"
import { useClientProject } from "@/_lib/Contexts/ClientProjectContext"
import { useSocket } from "@/_lib/Contexts/SocketContext"
import type {
  ComputeHistoryPoint,
  ProjectWithHealth,
} from "@/_lib/Types/project.types"

type Metric = "cpu_usage" | "memory_usage_gb"
type ComputeSocketPayload = {
  project_id: string
  cpu_usage: number | null
  memory_usage_gb: number | null
  sampled_at: string
}

const PALETTE = [
  "#5980a6",
  "#f59e0b",
  "#22c55e",
  "#ef4444",
  "#a855f7",
  "#0ea5e9",
]
const HISTORY_WINDOW_MS = 60 * 60_000
const UNIT: Record<Metric, string> = { cpu_usage: "vCPU", memory_usage_gb: "GB" }

function formatTick(ts: number) {
  return new Date(ts * 1000).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  })
}

export function ComputeSummaryChart({
  projects,
}: {
  projects: ProjectWithHealth[]
}) {
  const { fetchComputeHistory } = useClientProject()
  const { socket } = useSocket()
  const [metric, setMetric] = useState<Metric>("cpu_usage")
  const [seriesByProject, setSeriesByProject] = useState<
    Record<string, ComputeHistoryPoint[]>
  >({})

  const linkedProjects = useMemo(
    () => projects.filter((p) => p.railway_project_id),
    [projects]
  )
  const linkedIds = linkedProjects.map((p) => p.id).join(",")

  useEffect(() => {
    if (linkedProjects.length === 0) return

    let cancelled = false

    Promise.all(
      linkedProjects.map((p) =>
        fetchComputeHistory(p.id)
          .then((points) => [p.id, points] as const)
          .catch(() => [p.id, []] as const)
      )
    ).then((results) => {
      if (!cancelled) setSeriesByProject(Object.fromEntries(results))
    })

    return () => {
      cancelled = true
    }
    // Only refetch when the set of linked project ids actually changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [linkedIds])

  useEffect(() => {
    if (!socket || linkedProjects.length === 0) return

    const subscribe = () => {
      for (const p of linkedProjects) socket.emit("project:subscribe", p.id)
    }
    const handleCompute = (payload: ComputeSocketPayload) => {
      if (!linkedProjects.some((p) => p.id === payload.project_id)) return

      const ts = Math.floor(new Date(payload.sampled_at).getTime() / 1000),
        cutoff = Math.floor((Date.now() - HISTORY_WINDOW_MS) / 1000)

      setSeriesByProject((prev) => {
        const next = [
          ...(prev[payload.project_id] ?? []),
          {
            ts,
            cpu_usage: payload.cpu_usage,
            memory_usage_gb: payload.memory_usage_gb,
          },
        ].filter((point) => point.ts >= cutoff)

        return { ...prev, [payload.project_id]: next }
      })
    }

    socket.on("connect", subscribe)
    socket.on("project:compute", handleCompute)
    if (socket.connected) subscribe()

    return () => {
      for (const p of linkedProjects) socket.emit("project:unsubscribe", p.id)
      socket.off("connect", subscribe)
      socket.off("project:compute", handleCompute)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [socket, linkedIds])

  const chartData = useMemo(() => {
    const byTs = new Map<number, Record<string, number | null | undefined>>()

    for (const project of linkedProjects) {
      for (const point of seriesByProject[project.id] ?? []) {
        const row = byTs.get(point.ts) ?? { ts: point.ts }
        row[project.id] = point[metric]
        byTs.set(point.ts, row)
      }
    }

    return Array.from(byTs.values()).sort(
      (a, b) => (a.ts as number) - (b.ts as number)
    )
  }, [linkedProjects, seriesByProject, metric])

  return (
    <div className="rounded-xl border border-[rgba(var(--ink),.12)] bg-[var(--fx-bg)] p-6">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-[var(--fx-text)]">
          Compute usage
        </h2>
        {linkedProjects.length > 0 && (
          <div className="flex gap-1 rounded-lg border border-[rgba(var(--ink),.12)] p-0.5">
            {(["cpu_usage", "memory_usage_gb"] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMetric(m)}
                className={`rounded-md px-2.5 py-1 text-[12px] font-semibold transition-colors ${
                  metric === m
                    ? "bg-[var(--fx-accent)] text-white"
                    : "text-[rgba(var(--ink),.6)] hover:text-[var(--fx-text)]"
                }`}
              >
                {m === "cpu_usage" ? "CPU" : "Memory"}
              </button>
            ))}
          </div>
        )}
      </div>

      {linkedProjects.length === 0 ? (
        <p className="mt-3 text-[14px] text-[rgba(var(--ink),.55)]">
          None of your projects are linked to a Railway service yet.
        </p>
      ) : (
        <div className="mt-4 h-[260px]">
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={chartData}
                margin={{ top: 4, right: 8, left: 8, bottom: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="rgba(var(--ink),.08)"
                />
                <XAxis
                  dataKey="ts"
                  tickFormatter={formatTick}
                  stroke="rgba(var(--ink),.4)"
                  fontSize={11}
                  tickLine={false}
                />
                <YAxis
                  stroke="rgba(var(--ink),.4)"
                  fontSize={11}
                  tickLine={false}
                  width={40}
                  unit={` ${UNIT[metric]}`}
                />
                <Tooltip
                  labelFormatter={(ts) => formatTick(ts as number)}
                  formatter={(value, name) => [
                    `${Number(value).toFixed(2)} ${UNIT[metric]}`,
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
                {linkedProjects.map((project, index) => (
                  <Line
                    key={project.id}
                    dataKey={project.id}
                    name={project.name}
                    stroke={PALETTE[index % PALETTE.length]}
                    strokeWidth={2}
                    dot={false}
                    connectNulls
                  />
                ))}
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-[13px] text-[rgba(var(--ink),.5)]">
              Gathering usage history…
            </p>
          )}
        </div>
      )}
    </div>
  )
}
