import { useState } from "react"
import { View } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { ScreenBackground } from "@/components/ui/screen-background"
import { ThemedText } from "@/components/ui/themed-text"
import { useFerraTheme } from "@/hooks/use-theme"
import { useAuth } from "@/lib/auth-context"

export default function More() {
  const { colors } = useFerraTheme()
  const { session, logout } = useAuth()
  const [loggingOut, setLoggingOut] = useState(false)

  async function handleLogout() {
    setLoggingOut(true)
    await logout()
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.fxBg }}>
      <ScreenBackground />
      <SafeAreaView style={{ flex: 1 }}>
      <View style={{ flex: 1, padding: 20, gap: 16 }}>
        <ThemedText variant="title">More</ThemedText>

        <Card>
          <ThemedText style={{ marginBottom: 2 }}>
            {session?.profile.first_name} {session?.profile.last_name}
          </ThemedText>
          <ThemedText variant="muted" style={{ fontSize: 13 }}>
            {session?.profile.email}
          </ThemedText>
          {session?.profile.job_title && (
            <ThemedText variant="muted" style={{ fontSize: 13, marginTop: 2 }}>
              {session.profile.job_title}
            </ThemedText>
          )}
        </Card>

        <ThemedText variant="muted" style={{ fontSize: 14 }}>
          Events, contact submissions, team and testimonials are coming in Phase 3.
        </ThemedText>

        <View style={{ marginTop: "auto", marginBottom: 90 }}>
          <Button
            label="Log out"
            variant="destructive"
            onPress={handleLogout}
            loading={loggingOut}
            disabled={loggingOut}
          />
        </View>
      </View>
      </SafeAreaView>
    </View>
  )
}
