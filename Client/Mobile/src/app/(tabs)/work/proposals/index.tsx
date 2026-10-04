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
import { formatCurrency } from "@/lib/finance"
import { PROPOSAL_STATUS_LABEL, PROPOSAL_STATUS_TONE } from "@/lib/presentation"
import type { Client, Proposal } from "@/lib/types"

export default function ProposalsList() {
  const { colors } = useFerraTheme()
  const { data: proposals, loading, refreshing, error, refresh } = useResourceList<Proposal>("/proposal")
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
          <ThemedText variant="title">Proposals</ThemedText>
        </View>

        {loading ? (
          <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
            <ActivityIndicator color={colors.fxAccent} />
          </View>
        ) : error ? (
          <EmptyState message={error} />
        ) : (
          <FlatList
            data={proposals}
            keyExtractor={(item) => item.id}
            contentContainerStyle={{ padding: 20, gap: 10 }}
            onRefresh={refresh}
            refreshing={refreshing}
            ListEmptyComponent={<EmptyState message="No proposals yet." />}
            renderItem={({ item }) => (
              <ListRow
                title={`${item.title} · ${item.proposal_number}`}
                subtitle={
                  clientNames.get(item.client_id) ??
                  (item.value && item.currency ? formatCurrency(item.value, item.currency) : "—")
                }
                badgeLabel={PROPOSAL_STATUS_LABEL[item.status]}
                badgeTone={PROPOSAL_STATUS_TONE[item.status]}
                onPress={() => router.push(`/work/proposals/${item.id}`)}
              />
            )}
          />
        )}
      </SafeAreaView>
    </View>
  )
}
