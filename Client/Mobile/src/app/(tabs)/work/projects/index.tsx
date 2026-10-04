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
import { PROJECT_STATUS_LABEL, PROJECT_STATUS_TONE } from "@/lib/presentation"
import type { Client, ProjectWithHealth } from "@/lib/types"

export default function ProjectsList() {
  const { colors } = useFerraTheme()
  const { data: projects, loading, refreshing, error, refresh } =
    useResourceList<ProjectWithHealth>("/project")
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
          <ThemedText variant="title">Projects</ThemedText>
        </View>

        {loading ? (
          <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
            <ActivityIndicator color={colors.fxAccent} />
          </View>
        ) : error ? (
          <EmptyState message={error} />
        ) : (
          <FlatList
            data={projects}
            keyExtractor={(item) => item.id}
            contentContainerStyle={{ padding: 20, gap: 10 }}
            onRefresh={refresh}
            refreshing={refreshing}
            ListEmptyComponent={<EmptyState message="No projects yet." />}
            renderItem={({ item }) => (
              <ListRow
                title={item.name}
                subtitle={
                  item.scope === "external"
                    ? (clientNames.get(item.client_id ?? "") ?? "External client")
                    : "Internal project"
                }
                badgeLabel={PROJECT_STATUS_LABEL[item.status]}
                badgeTone={PROJECT_STATUS_TONE[item.status]}
                onPress={() => router.push(`/work/projects/${item.id}`)}
              />
            )}
          />
        )}
      </SafeAreaView>
    </View>
  )
}
