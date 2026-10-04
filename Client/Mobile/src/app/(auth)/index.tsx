import { useState } from "react"
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  View,
} from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import { router } from "expo-router"
import { Button } from "@/components/ui/button"
import { ScreenBackground } from "@/components/ui/screen-background"
import { TextField } from "@/components/ui/text-field"
import { ThemedText } from "@/components/ui/themed-text"
import { fonts } from "@/constants/theme"
import { useFerraTheme } from "@/hooks/use-theme"
import { useAuth } from "@/lib/auth-context"

export default function Login() {
  const { colors } = useFerraTheme()
  const { loginStaff } = useAuth()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit() {
    setError(null)
    setSubmitting(true)

    try {
      const result = await loginStaff(email.trim(), password)

      if ("requires_2fa_setup" in result) {
        router.push({
          pathname: "/two-factor-setup",
          params: { setupToken: result.setup_token },
        })
      } else {
        router.push({
          pathname: "/two-factor-challenge",
          params: { challengeToken: result.challenge_token },
        })
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.fxBg }}>
      <ScreenBackground />
      <SafeAreaView style={{ flex: 1 }}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={{ flexGrow: 1, padding: 24 }}
          keyboardShouldPersistTaps="handled"
        >
          <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
            <Image
              source={require("@/assets/images/ferra-logo.png")}
              style={{ width: 28, height: 28 }}
              resizeMode="contain"
            />
            <ThemedText
              style={{
                fontFamily: fonts.condensedBold,
                fontSize: 20,
                letterSpacing: 0.4,
                textTransform: "uppercase",
              }}
            >
              Ferra
            </ThemedText>
          </View>

          <View style={{ flex: 1, justifyContent: "center", gap: 20 }}>
            <View>
              <ThemedText
                style={{
                  fontFamily: fonts.condensedSemiBold,
                  fontSize: 36,
                  letterSpacing: 0.4,
                  textTransform: "uppercase",
                  marginBottom: 10,
                }}
              >
                Welcome back
              </ThemedText>
              <ThemedText variant="muted" style={{ lineHeight: 20 }}>
                Official Ferra portal login. Enter your details below.
              </ThemedText>
            </View>

            <View style={{ gap: 16 }}>
              <TextField
                label="Email"
                value={email}
                onChangeText={setEmail}
                autoCapitalize="none"
                autoComplete="email"
                keyboardType="email-address"
                placeholder="you@company.com"
                editable={!submitting}
              />
              <TextField
                label="Password"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                autoComplete="password"
                placeholder="••••••••"
                editable={!submitting}
                error={error ?? undefined}
              />
            </View>

            <Button
              label={submitting ? "Signing in…" : "Sign in"}
              onPress={handleSubmit}
              disabled={submitting || !email || !password}
              loading={submitting}
              withCorners
            />
          </View>

          <ThemedText
            variant="muted"
            style={{ fontSize: 11, textAlign: "center" }}
          >
            © 2026 Ferra. All rights reserved.
          </ThemedText>
        </ScrollView>
      </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  )
}
