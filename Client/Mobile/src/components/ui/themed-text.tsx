import { Text, type TextProps } from "react-native"
import { fonts } from "@/constants/theme"
import { useFerraTheme } from "@/hooks/use-theme"

type Variant =
  | "eyebrow"
  | "title"
  | "heading"
  | "body"
  | "bodyMedium"
  | "muted"
  | "label"

const variantStyle: Record<
  Variant,
  { fontFamily: string; fontSize: number; letterSpacing?: number }
> = {
  eyebrow: { fontFamily: fonts.sansSemiBold, fontSize: 12, letterSpacing: 1 },
  title: { fontFamily: fonts.condensedSemiBold, fontSize: 26 },
  heading: { fontFamily: fonts.condensedSemiBold, fontSize: 18 },
  body: { fontFamily: fonts.sans, fontSize: 15 },
  bodyMedium: { fontFamily: fonts.sansMedium, fontSize: 15 },
  muted: { fontFamily: fonts.sans, fontSize: 13 },
  label: { fontFamily: fonts.sansSemiBold, fontSize: 13 },
}

// Which theme color each variant resolves to by default — overridable via `style`.
function variantColor(
  variant: Variant,
  colors: ReturnType<typeof useFerraTheme>["colors"]
) {
  switch (variant) {
    case "eyebrow":
      return colors.fxAccentInk
    case "muted":
      return `rgba(${colors.ink.join(", ")}, 0.6)`
    default:
      return colors.fxText
  }
}

export function ThemedText({
  variant = "body",
  style,
  ...rest
}: TextProps & { variant?: Variant }) {
  const { colors } = useFerraTheme()

  return (
    <Text
      style={[
        variantStyle[variant],
        { color: variantColor(variant, colors) },
        variant === "eyebrow" && {
          textTransform: "uppercase",
        },
        style,
      ]}
      {...rest}
    />
  )
}
