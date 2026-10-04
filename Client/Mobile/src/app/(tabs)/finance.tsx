import { View } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import { ScreenBackground } from "@/components/ui/screen-background"
import { ThemedText } from "@/components/ui/themed-text"
import { useFerraTheme } from "@/hooks/use-theme"

export default function Finance() {
  const { colors } = useFerraTheme()

  return (
    <View style={{ flex: 1, backgroundColor: colors.fxBg }}>
      <ScreenBackground />
      <SafeAreaView style={{ flex: 1 }}>
        <View
          style={{
            flex: 1,
            alignItems: "center",
            justifyContent: "center",
            padding: 24,
            gap: 8,
          }}
        >
          <ThemedText variant="heading">Finance</ThemedText>
          <ThemedText variant="muted" style={{ textAlign: "center" }}>
            Billing, invoices and payments are coming in Phase 2.
          </ThemedText>
        </View>
      </SafeAreaView>
    </View>
  )
}
