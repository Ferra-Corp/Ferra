import { View, type ViewProps } from "react-native"
import { radius } from "@/constants/theme"
import { useFerraTheme } from "@/hooks/use-theme"

// Border-only card — mirrors StatCard/SummaryCard in PortalDashboard.tsx
// (bg-[var(--fx-bg)] + border rgba(ink,.12), no shaded fill).
export function Card({ style, ...rest }: ViewProps) {
  const { colors } = useFerraTheme()

  return (
    <View
      style={[
        {
          backgroundColor: colors.fxBg,
          borderWidth: 1,
          borderColor: `rgba(${colors.ink.join(", ")}, 0.12)`,
          borderRadius: radius.xl,
          padding: 16,
        },
        style,
      ]}
      {...rest}
    />
  )
}
