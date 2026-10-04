import { useState } from "react"
import { ActivityIndicator, ScrollView, View } from "react-native"
import { useLocalSearchParams } from "expo-router"
import { SafeAreaView } from "react-native-safe-area-context"
import { BackLink } from "@/components/ui/back-link"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { DetailField } from "@/components/ui/detail-field"
import { EmptyState } from "@/components/ui/empty-state"
import { ScreenBackground } from "@/components/ui/screen-background"
import { ThemedText } from "@/components/ui/themed-text"
import { useFerraTheme } from "@/hooks/use-theme"
import { useResourceDetail } from "@/hooks/use-resource"
import { authenticatedFetch } from "@/lib/api"
import { useAuth } from "@/lib/auth-context"
import { canManageClients } from "@/lib/permissions"
import type { Client } from "@/lib/types"

export default function ClientDetail() {
  const { colors } = useFerraTheme()
  const { session } = useAuth()
  const { id } = useLocalSearchParams<{ id: string }>()
  const { data: client, loading, error, reload } = useResourceDetail<Client>(`/client/${id}`)
  const [toggling, setToggling] = useState(false)
  const [actionError, setActionError] = useState<string | null>(null)

  const permissions = session?.profile.permissions ?? []

  async function handleToggleActive() {
    if (!client) return

    setActionError(null)
    setToggling(true)

    const action = client.is_active ? "deactivate" : "activate"
    const result = await authenticatedFetch<Client>(`/client/${id}/${action}`, { method: "POST" })

    setToggling(false)

    if (!result.ok) return setActionError(result.error)

    reload()
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.fxBg }}>
      <ScreenBackground />
      <SafeAreaView style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={{ padding: 20, gap: 16 }}>
          <BackLink label="Back to clients" />

          {loading ? (
            <View style={{ paddingVertical: 60, alignItems: "center" }}>
              <ActivityIndicator color={colors.fxAccent} />
            </View>
          ) : error || !client ? (
            <EmptyState message={error ?? "Client not found."} />
          ) : (
            <>
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "flex-start",
                  justifyContent: "space-between",
                  gap: 12,
                }}
              >
                <ThemedText variant="title" style={{ flexShrink: 1 }}>
                  {client.company_name}
                </ThemedText>
                <Badge
                  label={client.is_active ? "Active" : "Inactive"}
                  tone={client.is_active ? "positive" : "negative"}
                />
              </View>

              <Card style={{ flexDirection: "row", flexWrap: "wrap", gap: 16 }}>
                <DetailField label="Contact" value={client.contact_name} />
                <DetailField label="Email" value={client.email} />
                <DetailField label="Phone" value={client.phone_number ?? "—"} />
              </Card>

              {canManageClients(permissions) && (
                <View style={{ gap: 8 }}>
                  <Button
                    label={client.is_active ? "Deactivate" : "Activate"}
                    variant={client.is_active ? "destructive" : "primary"}
                    onPress={handleToggleActive}
                    loading={toggling}
                    disabled={toggling}
                  />
                  {actionError && (
                    <ThemedText style={{ color: colors.destructive, fontSize: 12 }}>
                      {actionError}
                    </ThemedText>
                  )}
                </View>
              )}
            </>
          )}
        </ScrollView>
      </SafeAreaView>
    </View>
  )
}
