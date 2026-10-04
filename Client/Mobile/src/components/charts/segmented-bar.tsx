import { View } from "react-native"
import { ThemedText } from "@/components/ui/themed-text"

export type Segment = { label: string; count: number; color: string }

// A proportional stacked bar — same idea as the health-app reference's
// optimal/sub-optimal block row, continuous rather than discretized since our
// counts are small and vary a lot screen to screen.
export function SegmentedBar({ segments, height = 10 }: { segments: Segment[]; height?: number }) {
  const total = segments.reduce((sum, s) => sum + s.count, 0)
  const visible = segments.filter((s) => s.count > 0)

  if (total === 0 || visible.length === 0) return null

  return (
    <View
      style={{
        flexDirection: "row",
        height,
        borderRadius: height / 2,
        overflow: "hidden",
        gap: 2,
      }}
    >
      {visible.map((segment) => (
        <View key={segment.label} style={{ flex: segment.count, backgroundColor: segment.color }} />
      ))}
    </View>
  )
}

export function SegmentLegend({ segments }: { segments: Segment[] }) {
  const visible = segments.filter((s) => s.count > 0)

  return (
    <View style={{ flexDirection: "row", flexWrap: "wrap", columnGap: 16, rowGap: 6 }}>
      {visible.map((segment) => (
        <View key={segment.label} style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
          <View
            style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: segment.color }}
          />
          <ThemedText variant="muted" style={{ fontSize: 12 }}>
            {segment.label} · {segment.count}
          </ThemedText>
        </View>
      ))}
    </View>
  )
}
