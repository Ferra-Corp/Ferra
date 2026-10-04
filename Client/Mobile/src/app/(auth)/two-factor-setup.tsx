import { useEffect, useState } from "react"
import {
  ActivityIndicator,
  Image,
  ScrollView,
  View,
} from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import { router, useLocalSearchParams } from "expo-router"
import { Button } from "@/components/ui/button"
import { OtpInput } from "@/components/ui/otp-input"
import { ScreenBackground } from "@/components/ui/screen-background"
import { ThemedText } from "@/components/ui/themed-text"
import { fonts } from "@/constants/theme"
import { useFerraTheme } from "@/hooks/use-theme"
import { useAuth } from "@/lib/auth-context"
import type { EnrollTwoFactorResult } from "@/lib/types"

function AuthHeading({ title, description }: { title: string; description: string }) {
  return (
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
        {title}
      </ThemedText>
      <ThemedText variant="muted" style={{ lineHeight: 20 }}>
        {description}
      </ThemedText>
    </View>
  )
}

export default function TwoFactorSetup() {
  const { colors } = useFerraTheme()
  const { setupToken } = useLocalSearchParams<{ setupToken: string }>()
  const { enrollTwoFactor, confirmTwoFactor } = useAuth()

  const [enrollment, setEnrollment] = useState<EnrollTwoFactorResult | null>(null)
  const [enrollError, setEnrollError] = useState<string | null>(null)
  const [code, setCode] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [recoveryCodes, setRecoveryCodes] = useState<string[] | null>(null)

  useEffect(() => {
    enrollTwoFactor(setupToken)
      .then(setEnrollment)
      .catch((err) =>
        setEnrollError(err instanceof Error ? err.message : "Could not start two-factor setup.")
      )
    // Only once, on mount — re-enrolling would invalidate the already-displayed secret.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  async function verify(value: string) {
    if (value.length < 6) return
    setError(null)
    setSubmitting(true)

    try {
      const result = await confirmTwoFactor(value, setupToken)
      setRecoveryCodes(result.recovery_codes)
    } catch (err) {
      setError(
        err instanceof Error && err.message === "Invalid code"
          ? "That code is incorrect. Check your authenticator app and try again."
          : err instanceof Error
            ? err.message
            : "That code didn't work. Enter the current one from your app."
      )
      setCode("")
    } finally {
      setSubmitting(false)
    }
  }

  const borderSubtle = `rgba(${colors.ink.join(", ")}, 0.15)`

  if (recoveryCodes) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.fxBg }}>
        <ScreenBackground />
        <SafeAreaView style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={{ padding: 24 }}>
          <AuthHeading
            title="Save your recovery codes"
            description="Each code can be used once if you lose access to your authenticator. They won't be shown again."
          />

          <View
            style={{
              flexDirection: "row",
              flexWrap: "wrap",
              borderWidth: 1,
              borderColor: borderSubtle,
              padding: 16,
              marginBottom: 20,
              gap: 8,
            }}
          >
            {recoveryCodes.map((rc) => (
              <ThemedText
                key={rc}
                style={{ width: "50%", fontFamily: "monospace", fontSize: 13 }}
              >
                {rc}
              </ThemedText>
            ))}
          </View>

          <Button
            label="Continue to the dashboard"
            onPress={() => router.replace("/")}
            withCorners
          />
        </ScrollView>
        </SafeAreaView>
      </View>
    )
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.fxBg }}>
      <ScreenBackground />
      <SafeAreaView style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{ padding: 24 }}>
        <AuthHeading
          title="Set up two-factor"
          description="Scan this QR code with your authenticator app, then enter the 6-digit code it shows."
        />

        {enrollError ? (
          <ThemedText style={{ color: colors.destructive, fontSize: 13 }}>
            {enrollError}
          </ThemedText>
        ) : !enrollment ? (
          <View style={{ paddingVertical: 40, alignItems: "center" }}>
            <ActivityIndicator />
          </View>
        ) : (
          <View style={{ gap: 18 }}>
            <View style={{ alignItems: "center" }}>
              <Image
                source={{ uri: enrollment.qr_code_data_url }}
                style={{
                  width: 180,
                  height: 180,
                  borderWidth: 1,
                  borderColor: borderSubtle,
                }}
              />
            </View>

            <ThemedText
              variant="muted"
              style={{ textAlign: "center", fontSize: 13 }}
            >
              Can’t scan it? Enter this code manually:{"\n"}
              <ThemedText style={{ fontFamily: "monospace", fontSize: 13 }}>
                {enrollment.secret}
              </ThemedText>
            </ThemedText>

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
              label={submitting ? "Verifying…" : "Verify and enable"}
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
