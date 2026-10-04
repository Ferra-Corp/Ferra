import { Pressable } from "react-native"
import FontAwesome from "@expo/vector-icons/FontAwesome"
import { router } from "expo-router"
import { useFerraTheme } from "@/hooks/use-theme"
import { ThemedText } from "./themed-text"

// Every screen needs its own back affordance since the app keeps
// headerShown:false throughout — matches the web's "← Back to projects" link.
export function BackLink({ label, onPress }: { label: string; onPress?: () => void }) {
  const { colors } = useFerraTheme()

  return (
    <Pressable
      onPress={onPress ?? (() => router.back())}
      style={({ pressed }) => ({
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
        alignSelf: "flex-start",
        opacity: pressed ? 0.7 : 1,
      })}
    >
      <FontAwesome name="angle-left" size={16} color={colors.fxAccentInk} />
      <ThemedText variant="label" style={{ color: colors.fxAccentInk }}>
        {label}
      </ThemedText>
    </Pressable>
  )
}
