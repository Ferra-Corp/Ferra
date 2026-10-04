import { useMemo } from "react"
import { View } from "react-native"
import { LineChart, yAxisSides } from "react-native-gifted-charts"
import { Card } from "@/components/ui/card"
import { DetailField } from "@/components/ui/detail-field"
import { ThemedText } from "@/components/ui/themed-text"
import { useFerraTheme } from "@/hooks/use-theme"
import type { ComputeHistoryPoint } from "@/lib/types"

const CPU_COLOR = "#5980a6"
const MEMORY_COLOR = "#f59e0b"
const MAX_LABELS = 6

function formatTick(ts: number) {
  return new Date(ts * 1000).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
}

// Ported from Client/Web/components/dashboard/LiveComputeCard.tsx — the
// historical-fetch half only (GET /project/:id/compute-history). The web
// version also layers a Socket.IO live feed on top; mobile has no socket
// infrastructure yet, so this re-fetches on screen focus instead of streaming.
export function ComputeChart({ history }: { history: ComputeHistoryPoint[] }) {
  const { colors } = useFerraTheme()

  const labelEvery = Math.max(1, Math.ceil(history.length / MAX_LABELS))

  const cpuData = useMemo(
    () =>
      history.map((point, index) => ({
        value: point.cpu_usage ?? 0,
        label: index % labelEvery === 0 ? formatTick(point.ts) : undefined,
      })),
    [history, labelEvery]
  )

  const memoryData = useMemo(
    () => history.map((point) => ({ value: point.memory_usage_gb ?? 0 })),
    [history]
  )

  const latest = history[history.length - 1]

  if (history.length === 0) {
    return (
      <Card>
        <ThemedText variant="heading" style={{ marginBottom: 4 }}>
          Live compute
        </ThemedText>
        <ThemedText variant="muted" style={{ fontSize: 13 }}>
          Gathering usage history…
        </ThemedText>
      </Card>
    )
  }

  return (
    <Card>
      <ThemedText variant="heading" style={{ marginBottom: 12 }}>
        Live compute
      </ThemedText>

      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 16, marginBottom: 16 }}>
        <DetailField
          label="CPU (vCPU)"
          value={latest?.cpu_usage != null ? latest.cpu_usage.toFixed(2) : "—"}
        />
        <DetailField
          label="Memory"
          value={latest?.memory_usage_gb != null ? `${latest.memory_usage_gb.toFixed(2)} GB` : "—"}
        />
      </View>

      <LineChart
        data={cpuData}
        secondaryData={memoryData}
        height={160}
        spacing={Math.max(28, 260 / Math.max(history.length, 1))}
        initialSpacing={12}
        color={CPU_COLOR}
        secondaryLineConfig={{ color: MEMORY_COLOR, curved: true }}
        dataPointsColor={CPU_COLOR}
        thickness={2}
        hideDataPoints
        curved
        hideRules
        yAxisColor="transparent"
        xAxisColor="transparent"
        yAxisTextStyle={{ color: CPU_COLOR, fontSize: 10 }}
        secondaryYAxis={{ yAxisSide: yAxisSides.RIGHT }}
        xAxisLabelTextStyle={{ color: `rgba(${colors.ink.join(", ")}, 0.5)`, fontSize: 10 }}
      />

      <View style={{ flexDirection: "row", gap: 16, marginTop: 8 }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
          <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: CPU_COLOR }} />
          <ThemedText variant="muted" style={{ fontSize: 12 }}>
            CPU
          </ThemedText>
        </View>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
          <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: MEMORY_COLOR }} />
          <ThemedText variant="muted" style={{ fontSize: 12 }}>
            Memory
          </ThemedText>
        </View>
      </View>
    </Card>
  )
}
