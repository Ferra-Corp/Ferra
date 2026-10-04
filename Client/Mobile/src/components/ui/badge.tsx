import { Text, View } from "react-native"
import { fonts } from "@/constants/theme"
import { useFerraTheme } from "@/hooks/use-theme"

export type BadgeTone = "positive" | "neutral" | "negative"

// Mirrors StatusBadge.tsx — "tag" (filled) vs "tag-outline" (bordered).
export function Badge({ label, tone }: { label: string; tone: BadgeTone }) {
  const { colors } = useFerraTheme()

  const backgroundColor = tone === "positive" ? colors.fxTint : "transparent"
  const borderColor =
    tone === "negative"
      ? "rgba(239, 68, 68, 0.35)"
      : tone === "neutral"
        ? `rgba(${colors.ink.join(", ")}, 0.16)`
        : "transparent"
  const textColor =
    tone === "positive"
      ? colors.fxDeep
      : tone === "negative"
        ? "#ef4444"
        : `rgba(${colors.ink.join(", ")}, 0.6)`

  return (
    <View
      style={{
        alignSelf: "flex-start",
        paddingHorizontal: 10,
        paddingVertical: 3,
        borderWidth: tone === "positive" ? 0 : 1,
        borderColor,
        backgroundColor,
      }}
    >
      <Text
        style={{
          fontFamily: fonts.sansMedium,
          fontSize: 11,
          letterSpacing: 0.3,
          textTransform: tone === "neutral" ? "uppercase" : "none",
          color: textColor,
        }}
      >
        {label}
      </Text>
    </View>
  )
}
