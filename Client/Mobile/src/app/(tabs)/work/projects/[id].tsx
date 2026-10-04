import { useMemo } from "react"
import { ActivityIndicator, ScrollView, View } from "react-native"
import { useLocalSearchParams } from "expo-router"
import { SafeAreaView } from "react-native-safe-area-context"
import { BackLink } from "@/components/ui/back-link"
import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"
import { ComputeChart } from "@/components/charts/compute-chart"
import { DetailField } from "@/components/ui/detail-field"
import { EmptyState } from "@/components/ui/empty-state"
import { HealthIndicator } from "@/components/ui/health-indicator"
import { ScreenBackground } from "@/components/ui/screen-background"
import { ThemedText } from "@/components/ui/themed-text"
import { useFerraTheme } from "@/hooks/use-theme"
import { useResourceDetail, useResourceList } from "@/hooks/use-resource"
import { formatDate } from "@/lib/finance"
import { PROJECT_STATUS_LABEL, PROJECT_STATUS_TONE } from "@/lib/presentation"
import type { Client, ComputeHistoryPoint, ProjectWithHealth } from "@/lib/types"

export default function ProjectDetail() {
  const { colors } = useFerraTheme()
  const { id } = useLocalSearchParams<{ id: string }>()
  const { data: project, loading, error } = useResourceDetail<ProjectWithHealth>(`/project/${id}`)
  const { data: clients } = useResourceList<Client>("/client")
  const { data: computeHistory } = useResourceList<ComputeHistoryPoint>(
    `/project/${id}/compute-history`,
    { enabled: !!project?.railway_project_id }
  )

  const clientName = useMemo(() => {
    if (!project?.client_id) return null

    return clients.find((client) => client.id === project.client_id)?.company_name ?? null
  }, [clients, project])

  return (
    <View style={{ flex: 1, backgroundColor: colors.fxBg }}>
      <ScreenBackground />
      <SafeAreaView style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={{ padding: 20, gap: 16 }}>
          <BackLink label="Back to projects" />

          {loading ? (
            <View style={{ paddingVertical: 60, alignItems: "center" }}>
              <ActivityIndicator color={colors.fxAccent} />
            </View>
          ) : error || !project ? (
            <EmptyState message={error ?? "Project not found."} />
          ) : (
            <>
              <View style={{ gap: 8 }}>
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "flex-start",
                    justifyContent: "space-between",
                    gap: 12,
                  }}
                >
                  <ThemedText variant="title" style={{ flexShrink: 1 }}>
                    {project.name}
                  </ThemedText>
                  <Badge
                    label={PROJECT_STATUS_LABEL[project.status]}
                    tone={PROJECT_STATUS_TONE[project.status]}
                  />
                </View>
                <HealthIndicator health={project.health} />
              </View>

              {project.description && (
                <ThemedText variant="muted" style={{ lineHeight: 20 }}>
                  {project.description}
                </ThemedText>
              )}

              <Card style={{ flexDirection: "row", flexWrap: "wrap", gap: 16 }}>
                <DetailField
                  label="Client"
                  value={project.scope === "external" ? (clientName ?? "—") : "Internal"}
                />
                <DetailField
                  label="Budget"
                  value={project.budget ? Number(project.budget).toLocaleString() : "—"}
                />
                <DetailField
                  label="Start date"
                  value={project.start_date ? formatDate(project.start_date) : "—"}
                />
                <DetailField
                  label="End date"
                  value={project.end_date ? formatDate(project.end_date) : "—"}
                />
              </Card>

              {project.railway_project_id ? (
                <ComputeChart history={computeHistory} />
              ) : (
                <Card>
                  <ThemedText variant="heading" style={{ marginBottom: 4 }}>
                    Live compute
                  </ThemedText>
                  <ThemedText variant="muted" style={{ fontSize: 13 }}>
                    This project isn’t linked to a Railway service yet.
                  </ThemedText>
                </Card>
              )}
            </>
          )}
        </ScrollView>
      </SafeAreaView>
    </View>
  )
}
