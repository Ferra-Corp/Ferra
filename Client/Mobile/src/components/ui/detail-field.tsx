import { View } from "react-native"
import { ThemedText } from "./themed-text"

// One label/value cell — lay several out in a parent `flexDirection: "row",
// flexWrap: "wrap", gap: 12` container (flexBasis "47%" each) for a 2-column
// grid, mirroring the web's dl/dt/dd detail layout.
export function DetailField({ label, value }: { label: string; value: string }) {
  return (
    <View style={{ flexBasis: "47%", flexGrow: 1, gap: 2 }}>
      <ThemedText variant="muted" style={{ fontSize: 12 }}>
        {label}
      </ThemedText>
      <ThemedText>{value}</ThemedText>
    </View>
  )
}
