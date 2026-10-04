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
import type { Client } from "@/lib/types"

export default function ClientsList() {
  const { colors } = useFerraTheme()
  const { data: clients, loading, refreshing, error, refresh } = useResourceList<Client>("/client")

  return (
    <View style={{ flex: 1, backgroundColor: colors.fxBg }}>
      <ScreenBackground />
      <SafeAreaView style={{ flex: 1 }}>
        <View style={{ paddingHorizontal: 20, paddingTop: 16, gap: 12 }}>
          <BackLink label="Back to Work" />
          <ThemedText variant="title">Clients</ThemedText>
        </View>

        {loading ? (
          <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
            <ActivityIndicator color={colors.fxAccent} />
          </View>
        ) : error ? (
          <EmptyState message={error} />
        ) : (
          <FlatList
            data={clients}
            keyExtractor={(item) => item.id}
            contentContainerStyle={{ padding: 20, gap: 10 }}
            onRefresh={refresh}
            refreshing={refreshing}
            ListEmptyComponent={<EmptyState message="No clients yet." />}
            renderItem={({ item }) => (
              <ListRow
                title={item.company_name}
                subtitle={item.contact_name}
                badgeLabel={item.is_active ? "Active" : "Inactive"}
                badgeTone={item.is_active ? "positive" : "negative"}
                onPress={() => router.push(`/work/clients/${item.id}`)}
              />
            )}
          />
        )}
      </SafeAreaView>
    </View>
  )
}
