"use client"

import { useEffect, useState } from "react"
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
import { useSocket } from "@/_lib/Contexts/SocketContext"
import type { ComputeHistoryPoint } from "@/_lib/Types/project.types"

type ComputeSnapshot = {
  cpu_usage: number | null
  memory_usage_gb: number | null
  sampled_at: string
}

const CPU_COLOR = "#5980a6"
const MEMORY_COLOR = "#f59e0b"
const HISTORY_WINDOW_MS = 60 * 60_000

function formatTick(ts: number) {
  return new Date(ts * 1000).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  })
}

// Shared between the client and portal project detail pages — identical
// chart/socket behavior, only the fetchComputeHistory source differs
// (client vs portal API routes), so it's passed in rather than imported.
export function LiveComputeCard({
  projectId,
  railwayProjectId,
  fetchComputeHistory,
}: {
  projectId: string
  railwayProjectId: string | null
  fetchComputeHistory: (id: string) => Promise<ComputeHistoryPoint[]>
}) {
  const { socket } = useSocket()
  const [compute, setCompute] = useState<ComputeSnapshot | null>(null)
  const [history, setHistory] = useState<ComputeHistoryPoint[]>([])

  useEffect(() => {
    fetchComputeHistory(projectId)
      .then(setHistory)
      .catch(() => {})
    // Only once, on mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [projectId])

  useEffect(() => {
    if (!socket) return

    const subscribe = () => socket.emit("project:subscribe", projectId)
    const handleCompute = (
      payload: ComputeSnapshot & { project_id: string }
    ) => {
      if (payload.project_id !== projectId) return

      setCompute(payload)

      const ts = Math.floor(new Date(payload.sampled_at).getTime() / 1000),
        cutoff = Math.floor((Date.now() - HISTORY_WINDOW_MS) / 1000)

      setHistory((prev) =>
        [
          ...prev,
          {
            ts,
            cpu_usage: payload.cpu_usage,
            memory_usage_gb: payload.memory_usage_gb,
          },
        ].filter((point) => point.ts >= cutoff)
      )
    }

    socket.on("connect", subscribe)
    socket.on("project:compute", handleCompute)
    if (socket.connected) subscribe()

    return () => {
      socket.emit("project:unsubscribe", projectId)
      socket.off("connect", subscribe)
      socket.off("project:compute", handleCompute)
    }
  }, [socket, projectId])

  return (
    <div className="rounded-xl border border-[rgba(var(--ink),.12)] bg-[var(--fx-bg)] p-6">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-[var(--fx-text)]">
          Live compute
        </h2>
        {compute && (
          <span className="flex items-center gap-1.5 text-[12px] text-[rgba(var(--ink),.55)]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#22c55e]" />
            Live
          </span>
        )}
      </div>
      {railwayProjectId ? (
        <>
          <dl className="mt-4 grid grid-cols-2 gap-4">
            <div>
              <dt className="text-[12px] tracking-[.06em] text-[rgba(var(--ink),.5)] uppercase">
                CPU (vCPU)
              </dt>
              <dd className="mt-1 text-[20px] font-semibold text-[var(--fx-text)]">
                {compute?.cpu_usage != null
                  ? compute.cpu_usage.toFixed(2)
                  : "—"}
              </dd>
            </div>
            <div>
              <dt className="text-[12px] tracking-[.06em] text-[rgba(var(--ink),.5)] uppercase">
                Memory
              </dt>
              <dd className="mt-1 text-[20px] font-semibold text-[var(--fx-text)]">
                {compute?.memory_usage_gb != null
                  ? `${compute.memory_usage_gb.toFixed(2)} GB`
                  : "—"}
              </dd>
            </div>
          </dl>

          <div className="mt-6 h-[220px]">
            {history.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={history}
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
                    yAxisId="cpu"
                    stroke={CPU_COLOR}
                    fontSize={11}
                    tickLine={false}
                    width={40}
                  />
                  <YAxis
                    yAxisId="memory"
                    orientation="right"
                    stroke={MEMORY_COLOR}
                    fontSize={11}
                    tickLine={false}
                    width={40}
                  />
                  <Tooltip
                    labelFormatter={(ts) => formatTick(ts as number)}
                    formatter={(value, name) => [
                      `${Number(value).toFixed(2)}${name === "CPU" ? " vCPU" : " GB"}`,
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
                  <Line
                    yAxisId="cpu"
                    dataKey="cpu_usage"
                    name="CPU"
                    stroke={CPU_COLOR}
                    strokeWidth={2}
                    dot={false}
                    connectNulls
                  />
                  <Line
                    yAxisId="memory"
                    dataKey="memory_usage_gb"
                    name="Memory"
                    stroke={MEMORY_COLOR}
                    strokeWidth={2}
                    dot={false}
                    connectNulls
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-[13px] text-[rgba(var(--ink),.5)]">
                Gathering usage history…
              </p>
            )}
          </div>
        </>
      ) : (
        <p className="mt-3 text-[14px] text-[rgba(var(--ink),.55)]">
          This project isn’t linked to a Railway service yet.
        </p>
      )}
    </div>
  )
}
