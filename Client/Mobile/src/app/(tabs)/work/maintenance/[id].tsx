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
import { MAINTENANCE_STATUS_LABEL, MAINTENANCE_STATUS_TONE } from "@/lib/presentation"
import type { Client, MaintenanceDocument, MaintenanceRecord, Project } from "@/lib/types"

export default function MaintenanceDetail() {
  const { colors } = useFerraTheme()
  const { id } = useLocalSearchParams<{ id: string }>()
  const { data: record, loading, error } = useResourceDetail<MaintenanceRecord>(`/maintenance/${id}`)
  const { data: clients } = useResourceList<Client>("/client")
  const { data: projects } = useResourceList<Project>("/project")
  const { data: documents, loading: documentsLoading } = useResourceList<MaintenanceDocument>(
    `/maintenance-document?maintenance_id=${id}`
  )

  const clientName = useMemo(
    () => clients.find((client) => client.id === record?.client_id)?.company_name ?? "—",
    [clients, record]
  )

  const projectName = useMemo(
    () => projects.find((project) => project.id === record?.project_id)?.name ?? null,
    [projects, record]
  )

  return (
    <View style={{ flex: 1, backgroundColor: colors.fxBg }}>
      <ScreenBackground />
      <SafeAreaView style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={{ padding: 20, gap: 16 }}>
          <BackLink label="Back to maintenance" />

          {loading ? (
            <View style={{ paddingVertical: 60, alignItems: "center" }}>
              <ActivityIndicator color={colors.fxAccent} />
            </View>
          ) : error || !record ? (
            <EmptyState message={error ?? "Maintenance record not found."} />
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
                  {record.title}
                </ThemedText>
                <Badge
                  label={MAINTENANCE_STATUS_LABEL[record.status]}
                  tone={MAINTENANCE_STATUS_TONE[record.status]}
                />
              </View>

              {record.description && (
                <ThemedText variant="muted" style={{ lineHeight: 20 }}>
                  {record.description}
                </ThemedText>
              )}

              <Card style={{ flexDirection: "row", flexWrap: "wrap", gap: 16 }}>
                <DetailField label="Client" value={clientName} />
                {projectName && <DetailField label="Project" value={projectName} />}
                <DetailField label="Period start" value={formatDate(record.period_start)} />
                <DetailField label="Period end" value={formatDate(record.period_end)} />
              </Card>

              <View style={{ gap: 10 }}>
                <ThemedText variant="heading">Documents</ThemedText>
                {documentsLoading ? (
                  <ActivityIndicator color={colors.fxAccent} />
                ) : documents.length === 0 ? (
                  <ThemedText variant="muted" style={{ fontSize: 13 }}>
                    No documents attached.
                  </ThemedText>
                ) : (
                  <View style={{ gap: 10 }}>
                    {documents.map((document) => (
                      <Card key={document.id} style={{ gap: 4 }}>
                        <View
                          style={{
                            flexDirection: "row",
                            justifyContent: "space-between",
                            alignItems: "flex-start",
                            gap: 8,
                          }}
                        >
                          <ThemedText style={{ flexShrink: 1 }} numberOfLines={1}>
                            {document.title}
                          </ThemedText>
                          {document.amount && document.currency && (
                            <ThemedText style={{ fontSize: 13 }}>
                              {formatCurrency(document.amount, document.currency)}
                            </ThemedText>
                          )}
                        </View>
                        <ThemedText variant="muted" style={{ fontSize: 12 }}>
                          {[document.category, document.document_date ? formatDate(document.document_date) : null]
                            .filter(Boolean)
                            .join(" · ")}
                        </ThemedText>
                        <Pressable onPress={() => Linking.openURL(document.document_url)}>
                          <ThemedText
                            style={{ color: colors.fxAccentInk, fontFamily: fonts.sansSemiBold, fontSize: 13 }}
                          >
                            View document →
                          </ThemedText>
                        </Pressable>
                      </Card>
                    ))}
                  </View>
                )}
              </View>
            </>
          )}
        </ScrollView>
      </SafeAreaView>
    </View>
  )
}
