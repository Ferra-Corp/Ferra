import { Text, TextInput, View, type TextInputProps } from "react-native"
import { fonts, radius } from "@/constants/theme"
import { useFerraTheme } from "@/hooks/use-theme"

// Mirrors AuthField / the `fieldClass` constant in components/auth/AuthCard.tsx.
export function TextField({
  label,
  error,
  ...rest
}: TextInputProps & { label: string; error?: string }) {
  const { colors } = useFerraTheme()
  const borderColor = `rgba(${colors.ink.join(", ")}, 0.2)`

  return (
    <View style={{ gap: 6 }}>
      <Text
        style={{
          fontFamily: fonts.sansSemiBold,
          fontSize: 13,
          color: colors.fxText,
        }}
      >
        {label}
      </Text>
      <TextInput
        placeholderTextColor={`rgba(${colors.ink.join(", ")}, 0.4)`}
        style={[
          {
            height: 44,
            borderRadius: radius.field,
            borderWidth: 1,
            borderColor,
            paddingHorizontal: 12,
            fontFamily: fonts.sans,
            fontSize: 15,
            color: colors.fxText,
          },
          rest.style,
        ]}
        {...rest}
      />
      {error && (
        <Text
          style={{
            fontFamily: fonts.sans,
            fontSize: 12,
            color: colors.destructive,
          }}
        >
          {error}
        </Text>
      )}
    </View>
  )
}
