import { ActivityIndicator, Pressable, Text, type PressableProps } from "react-native"
import { fonts } from "@/constants/theme"
import { useFerraTheme } from "@/hooks/use-theme"
import { Corners } from "./corners"

type Variant = "primary" | "ghost" | "destructive"

type Props = Omit<PressableProps, "children" | "style"> & {
  variant?: Variant
  label: string
  loading?: boolean
  withCorners?: boolean
}

// Mirrors .btn / .btn-primary / .btn-ghost in globals.css — sharp corners
// (border-radius: 0) are deliberate across the whole web app, not an oversight.
export function Button({
  variant = "primary",
  label,
  loading,
  disabled,
  withCorners,
  ...rest
}: Props) {
  const { colors } = useFerraTheme()
  const isDisabled = disabled || loading

  const backgroundColor = variant === "primary" ? colors.fxAccent : "transparent"

  const borderColor =
    variant === "primary"
      ? colors.fxAccent
      : variant === "destructive"
        ? colors.destructive
        : `rgba(${colors.ink.join(", ")}, 0.16)`

  const textColor =
    variant === "primary"
      ? "#f2f2f3"
      : variant === "destructive"
        ? colors.destructive
        : colors.fxText

  return (
    <Pressable
      disabled={isDisabled}
      style={({ pressed }) => ({
        position: "relative",
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        paddingVertical: 14,
        paddingHorizontal: 26,
        borderWidth: 1,
        backgroundColor,
        borderColor,
        opacity: isDisabled ? 0.6 : pressed ? 0.85 : 1,
      })}
      {...rest}
    >
      {withCorners && <Corners size="sm" />}
      {loading ? (
        <ActivityIndicator color={textColor} />
      ) : (
        <Text
          style={{
            fontFamily: fonts.condensedSemiBold,
            fontSize: 15,
            color: textColor,
          }}
        >
          {label}
        </Text>
      )}
    </Pressable>
  )
}
