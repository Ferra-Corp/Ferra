import { useMemo } from "react"
import { ActivityIndicator, Linking, Pressable, ScrollView, View } from "react-native"
import { useLocalSearchParams } from "expo-router"
import { SafeAreaView } from "react-native-safe-area-context"
import { BackLink } from "@/components/ui/back-link"
import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"
import { DetailField } from "@/components/ui/detail-field"
import { EmptyState } from "@/components/ui/empty-state"
import { ScreenBackground } from "@/components/ui/screen-background"
import { ThemedText } from "@/components/ui/themed-text"
import { fonts } from "@/constants/theme"
import { useFerraTheme } from "@/hooks/use-theme"
import { useResourceDetail, useResourceList } from "@/hooks/use-resource"
import { formatCurrency, formatDate } from "@/lib/finance"
import { PROPOSAL_STATUS_LABEL, PROPOSAL_STATUS_TONE } from "@/lib/presentation"
import type { Client, Project, Proposal } from "@/lib/types"

export default function ProposalDetail() {
  const { colors } = useFerraTheme()
  const { id } = useLocalSearchParams<{ id: string }>()
  const { data: proposal, loading, error } = useResourceDetail<Proposal>(`/proposal/${id}`)
  const { data: clients } = useResourceList<Client>("/client")
  const { data: projects } = useResourceList<Project>("/project")

  const clientName = useMemo(
    () => clients.find((client) => client.id === proposal?.client_id)?.company_name ?? "—",
    [clients, proposal]
  )

  const projectName = useMemo(
    () => projects.find((project) => project.id === proposal?.project_id)?.name ?? null,
    [projects, proposal]
  )

  return (
    <View style={{ flex: 1, backgroundColor: colors.fxBg }}>
      <ScreenBackground />
      <SafeAreaView style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={{ padding: 20, gap: 16 }}>
          <BackLink label="Back to proposals" />

          {loading ? (
            <View style={{ paddingVertical: 60, alignItems: "center" }}>
              <ActivityIndicator color={colors.fxAccent} />
            </View>
          ) : error || !proposal ? (
            <EmptyState message={error ?? "Proposal not found."} />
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
                <View style={{ flexShrink: 1 }}>
                  <ThemedText variant="title">{proposal.title}</ThemedText>
                  <ThemedText variant="muted" style={{ fontSize: 13 }}>
                    {proposal.proposal_number}
                  </ThemedText>
                </View>
                <Badge
                  label={PROPOSAL_STATUS_LABEL[proposal.status]}
                  tone={PROPOSAL_STATUS_TONE[proposal.status]}
                />
              </View>

              {proposal.description && (
                <ThemedText variant="muted" style={{ lineHeight: 20 }}>
                  {proposal.description}
                </ThemedText>
              )}

              <Card style={{ flexDirection: "row", flexWrap: "wrap", gap: 16 }}>
                <DetailField label="Client" value={clientName} />
                {projectName && <DetailField label="Project" value={projectName} />}
                <DetailField
                  label="Value"
                  value={
                    proposal.value && proposal.currency
                      ? formatCurrency(proposal.value, proposal.currency)
                      : "—"
                  }
                />
                <DetailField
                  label="Valid until"
                  value={proposal.valid_until ? formatDate(proposal.valid_until) : "—"}
                />
              </Card>

              {proposal.document_url && (
                <Pressable onPress={() => Linking.openURL(proposal.document_url!)}>
                  <ThemedText style={{ color: colors.fxAccentInk, fontFamily: fonts.sansSemiBold }}>
                    View document →
                  </ThemedText>
                </Pressable>
              )}
            </>
          )}
        </ScrollView>
      </SafeAreaView>
    </View>
  )
}
