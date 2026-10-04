import { useState } from "react"
import { ScrollView, View } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import { router, useLocalSearchParams } from "expo-router"
import Ionicons from "@expo/vector-icons/Ionicons"
import { Button } from "@/components/ui/button"
import { OtpInput } from "@/components/ui/otp-input"
import { ScreenBackground } from "@/components/ui/screen-background"
import { ThemedText } from "@/components/ui/themed-text"
import { fonts } from "@/constants/theme"
import { useFerraTheme } from "@/hooks/use-theme"
import { useAuth } from "@/lib/auth-context"

export default function TwoFactorChallenge() {
  const { colors } = useFerraTheme()
  const { challengeToken } = useLocalSearchParams<{ challengeToken: string }>()
  const { verifyTwoFactorChallenge } = useAuth()

  const [code, setCode] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [verified, setVerified] = useState(false)

  async function verify(value: string) {
    if (value.length < 6) return
    setError(null)
    setSubmitting(true)

    try {
      await verifyTwoFactorChallenge(challengeToken, value)
      setVerified(true)
      setTimeout(() => router.replace("/"), 700)
    } catch (err) {
      setError(
        err instanceof Error && err.message === "Invalid code"
          ? "That code is incorrect. Check your authenticator app and try again."
          : err instanceof Error
            ? err.message
            : "That code didn't work. Enter the current one from your app."
      )
      setCode("")
      setSubmitting(false)
    }
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.fxBg }}>
      <ScreenBackground />
      <SafeAreaView style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{ padding: 24, flexGrow: 1, justifyContent: "center" }}>
        <View style={{ marginBottom: 24 }}>
          <ThemedText
            style={{
              fontFamily: fonts.condensedSemiBold,
              fontSize: 32,
              letterSpacing: 0.4,
              textTransform: "uppercase",
              marginBottom: 10,
            }}
          >
            Two-factor check
          </ThemedText>
          <ThemedText variant="muted" style={{ lineHeight: 20 }}>
            Enter the 6-digit code from your authenticator app.
          </ThemedText>
        </View>

        {verified ? (
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 10,
              borderWidth: 1,
              borderColor: "rgba(89, 128, 166, 0.4)",
              backgroundColor: "rgba(89, 128, 166, 0.1)",
              paddingHorizontal: 16,
              paddingVertical: 14,
            }}
          >
            <Ionicons name="checkmark" size={18} color={colors.fxAccent} />
            <ThemedText style={{ fontSize: 14 }}>
              Verified. Taking you to your dashboard…
            </ThemedText>
          </View>
        ) : (
          <View style={{ gap: 18 }}>
            <View style={{ gap: 8 }}>
              <ThemedText variant="label">Authentication code</ThemedText>
              <OtpInput
                value={code}
                onChange={(value) => {
                  setCode(value)
                  setError(null)
                }}
                onComplete={verify}
                editable={!submitting}
              />
              {error && (
                <ThemedText style={{ color: colors.destructive, fontSize: 12 }}>
                  {error}
                </ThemedText>
              )}
            </View>

            <Button
              label={submitting ? "Verifying…" : "Verify"}
              onPress={() => verify(code)}
              disabled={submitting || code.length < 6}
              loading={submitting}
              withCorners
            />
          </View>
        )}
      </ScrollView>
      </SafeAreaView>
    </View>
  )
}
