import { useRef, useState } from "react"
import { TextInput, View } from "react-native"
import { fonts, radius } from "@/constants/theme"
import { useFerraTheme } from "@/hooks/use-theme"

const LENGTH = 6

// Mirrors the InputOTP 6-box layout in components/auth/TwoFactorForm.tsx —
// one logical code, rendered as individually-boxed digits with auto-advance.
export function OtpInput({
  value,
  onChange,
  onComplete,
  editable = true,
}: {
  value: string
  onChange: (value: string) => void
  onComplete?: (value: string) => void
  editable?: boolean
}) {
  const { colors } = useFerraTheme()
  const [focusedIndex, setFocusedIndex] = useState<number | null>(null)
  const inputs = useRef<(TextInput | null)[]>([])

  function setDigit(index: number, text: string) {
    const digit = text.replace(/\D/g, "").slice(-1)
    const next = value.split("")

    next[index] = digit ?? ""

    const joined = next.join("").slice(0, LENGTH)

    onChange(joined)

    if (digit && index < LENGTH - 1) inputs.current[index + 1]?.focus()
    if (joined.length === LENGTH) onComplete?.(joined)
  }

  function handleKeyPress(index: number, key: string) {
    if (key === "Backspace" && !value[index] && index > 0) {
      inputs.current[index - 1]?.focus()
    }
  }

  return (
    <View style={{ flexDirection: "row", gap: 8 }}>
      {Array.from({ length: LENGTH }, (_, index) => {
        const isFocused = focusedIndex === index

        return (
          <TextInput
            key={index}
            ref={(ref) => {
              inputs.current[index] = ref
            }}
            value={value[index] ?? ""}
            onChangeText={(text) => setDigit(index, text)}
            onKeyPress={({ nativeEvent }) => handleKeyPress(index, nativeEvent.key)}
            onFocus={() => setFocusedIndex(index)}
            onBlur={() => setFocusedIndex((current) => (current === index ? null : current))}
            editable={editable}
            keyboardType="number-pad"
            maxLength={1}
            textAlign="center"
            style={{
              flex: 1,
              height: 52,
              borderRadius: radius.field,
              borderWidth: isFocused ? 2 : 1,
              borderColor: isFocused
                ? colors.fxAccent
                : `rgba(${colors.ink.join(", ")}, 0.2)`,
              fontFamily: fonts.condensedSemiBold,
              fontSize: 26,
              color: colors.fxText,
            }}
          />
        )
      })}
    </View>
  )
}
