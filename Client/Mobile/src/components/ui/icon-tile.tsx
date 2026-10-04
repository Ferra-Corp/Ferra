import { Pressable } from "react-native"
import FontAwesome from "@expo/vector-icons/FontAwesome"
import { fonts, radius } from "@/constants/theme"
import { useFerraTheme } from "@/hooks/use-theme"
import { ThemedText } from "./themed-text"

// Icon-tile quick-nav shortcut — icon badge top, label bottom, mirrors the
// "Biomarkers Overview / Test History" tile grid in the reference dashboard.
// `summary` is optional — when provided (e.g. "2 active"), it renders as a
// prominent stat between the icon and label, same hierarchy as a StatCard.
export function IconTile({
  icon,
  label,
  summary,
  onPress,
}: {
  icon: React.ComponentProps<typeof FontAwesome>["name"]
  label: string
  summary?: string
  onPress: () => void
}) {
  const { colors } = useFerraTheme()

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => ({
        flexBasis: "47%",
        flexGrow: 1,
        backgroundColor: colors.fxBg,
        borderWidth: 1,
        borderColor: `rgba(${colors.ink.join(", ")}, 0.12)`,
        borderRadius: radius.xl,
        padding: 14,
        gap: summary ? 4 : 10,
        opacity: pressed ? 0.7 : 1,
      })}
    >
      <FontAwesome
        name="external-link"
        size={12}
        color={`rgba(${colors.ink.join(", ")}, 0.4)`}
        style={{ position: "absolute", top: 14, right: 14 }}
      />
      <FontAwesome name={icon} size={20} color={colors.fxDeep} />
      {summary && (
        <ThemedText style={{ fontFamily: fonts.sansSemiBold, fontSize: 20, marginTop: 4 }}>
          {summary}
        </ThemedText>
      )}
      <ThemedText style={{ fontSize: 14 }} variant={summary ? "muted" : "body"}>
        {label}
      </ThemedText>
    </Pressable>
  )
}
