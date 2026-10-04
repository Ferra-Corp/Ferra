import { View } from "react-native"
import { ThemedText } from "./themed-text"
import { HEALTH_COLOR, HEALTH_LABEL } from "@/lib/presentation"
import type { ProjectHealth } from "@/lib/types"

export function HealthIndicator({ health }: { health: ProjectHealth }) {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
      <View
        style={{
          width: 8,
          height: 8,
          borderRadius: 4,
          backgroundColor: HEALTH_COLOR[health],
        }}
      />
      <ThemedText variant="muted">{HEALTH_LABEL[health]}</ThemedText>
    </View>
  )
}
