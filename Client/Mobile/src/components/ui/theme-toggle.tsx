import { Pressable } from "react-native"
import Ionicons from "@expo/vector-icons/Ionicons"
import { useFerraTheme } from "@/hooks/use-theme"

// Mirrors .theme-toggle in globals.css — same floating-pill treatment as the
// nav bar (fx-nav bg, subtle border + shadow), icon shows the mode you'd
// switch TO, same as the web (moon while light, sun while dark).
export function ThemeToggle({ size = 44, iconSize = 18 }: { size?: number; iconSize?: number }) {
  const { colors, scheme, toggle } = useFerraTheme()

  return (
    <Pressable
      onPress={toggle}
      accessibilityRole="button"
      accessibilityLabel={scheme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
      style={({ pressed }) => ({
        width: size,
        height: size,
        borderRadius: size / 2,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: colors.fxNav,
        borderWidth: 1,
        borderColor: `rgba(${colors.ink.join(", ")}, 0.14)`,
        shadowColor: "#2b2b2d",
        shadowOpacity: 0.16,
        shadowRadius: 10,
        shadowOffset: { width: 0, height: 3 },
        elevation: 3,
        opacity: pressed ? 0.7 : 1,
      })}
    >
      <Ionicons
        name={scheme === "dark" ? "sunny" : "moon"}
        size={iconSize}
        color={colors.fxText}
      />
    </Pressable>
  )
}
