import { useMemo } from "react"
import { ActivityIndicator, FlatList, View } from "react-native"
import { router } from "expo-router"
import { SafeAreaView } from "react-native-safe-area-context"
import { BackLink } from "@/components/ui/back-link"
import { EmptyState } from "@/components/ui/empty-state"
import { ListRow } from "@/components/ui/list-row"
import { ScreenBackground } from "@/components/ui/screen-background"
import { ThemedText } from "@/components/ui/themed-text"
import { useFerraTheme } from "@/hooks/use-theme"
import { useResourceList } from "@/hooks/use-resource"
import { formatDate } from "@/lib/finance"
import { MAINTENANCE_STATUS_LABEL, MAINTENANCE_STATUS_TONE } from "@/lib/presentation"
import type { Client, MaintenanceRecord } from "@/lib/types"

export default function MaintenanceList() {
  const { colors } = useFerraTheme()
  const { data: records, loading, refreshing, error, refresh } =
    useResourceList<MaintenanceRecord>("/maintenance")
  const { data: clients } = useResourceList<Client>("/client")

  const clientNames = useMemo(() => {
    const map = new Map<string, string>()

    for (const client of clients) map.set(client.id, client.company_name)

    return map
  }, [clients])

  return (
    <View style={{ flex: 1, backgroundColor: colors.fxBg }}>
      <ScreenBackground />
      <SafeAreaView style={{ flex: 1 }}>
        <View style={{ paddingHorizontal: 20, paddingTop: 16, gap: 12 }}>
          <BackLink label="Back to Work" />
          <ThemedText variant="title">Maintenance</ThemedText>
        </View>

        {loading ? (
          <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
            <ActivityIndicator color={colors.fxAccent} />
          </View>
        ) : error ? (
          <EmptyState message={error} />
        ) : (
          <FlatList
            data={records}
            keyExtractor={(item) => item.id}
            contentContainerStyle={{ padding: 20, gap: 10 }}
            onRefresh={refresh}
            refreshing={refreshing}
            ListEmptyComponent={<EmptyState message="No maintenance records yet." />}
            renderItem={({ item }) => (
              <ListRow
                title={item.title}
                subtitle={`${clientNames.get(item.client_id) ?? "Unknown client"} · ${formatDate(item.period_start)} – ${formatDate(item.period_end)}`}
                badgeLabel={MAINTENANCE_STATUS_LABEL[item.status]}
                badgeTone={MAINTENANCE_STATUS_TONE[item.status]}
                onPress={() => router.push(`/work/maintenance/${item.id}`)}
              />
            )}
          />
        )}
      </SafeAreaView>
    </View>
  )
}
