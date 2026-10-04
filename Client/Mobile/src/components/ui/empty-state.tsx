import { View } from "react-native"
import { ThemedText } from "./themed-text"

// Shared error / empty / no-permission message block for list & detail
// screens. Loading states still use a plain ActivityIndicator inline, matching
// the rest of the app — this is only for the settled, content-less states.
export function EmptyState({ message }: { message: string }) {
  return (
    <View style={{ flex: 1, alignItems: "center", justifyContent: "center", padding: 32 }}>
      <ThemedText variant="muted" style={{ textAlign: "center" }}>
        {message}
      </ThemedText>
    </View>
  )
}
