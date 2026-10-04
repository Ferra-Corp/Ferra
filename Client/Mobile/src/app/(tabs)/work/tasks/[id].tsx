import { useMemo, useState } from "react"
import { ActivityIndicator, Pressable, ScrollView, View } from "react-native"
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
import { useStaffDirectory } from "@/hooks/use-staff-directory"
import { authenticatedFetch } from "@/lib/api"
import { formatDate, isOverdue } from "@/lib/finance"
import { useAuth } from "@/lib/auth-context"
import { canManageTasks } from "@/lib/permissions"
import { TASK_STATUS_LABEL, TASK_STATUS_TONE } from "@/lib/presentation"
import type { Project, Task, TaskStatus } from "@/lib/types"

const STATUS_OPTIONS: TaskStatus[] = ["todo", "in_progress", "blocked", "done"]

export default function TaskDetail() {
  const { colors } = useFerraTheme()
  const { session } = useAuth()
  const { id } = useLocalSearchParams<{ id: string }>()
  const { data: task, loading, error, reload } = useResourceDetail<Task>(`/task/${id}`)
  const { data: projects } = useResourceList<Project>("/project")
  const { nameById: staffNames } = useStaffDirectory()
  const [updatingStatus, setUpdatingStatus] = useState(false)
  const [actionError, setActionError] = useState<string | null>(null)

  const permissions = session?.profile.permissions ?? []

  const projectName = useMemo(
    () => projects.find((project) => project.id === task?.project_id)?.name ?? "Unknown project",
    [projects, task]
  )

  async function handleStatusChange(status: TaskStatus) {
    if (!task || status === task.status) return

    setActionError(null)
    setUpdatingStatus(true)

    const result = await authenticatedFetch<Task>(`/task/${id}`, {
      method: "PATCH",
      body: { status },
    })

    setUpdatingStatus(false)

    if (!result.ok) return setActionError(result.error)

    reload()
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.fxBg }}>
      <ScreenBackground />
      <SafeAreaView style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={{ padding: 20, gap: 16 }}>
          <BackLink label="Back to tasks" />

          {loading ? (
            <View style={{ paddingVertical: 60, alignItems: "center" }}>
              <ActivityIndicator color={colors.fxAccent} />
            </View>
          ) : error || !task ? (
            <EmptyState message={error ?? "Task not found."} />
          ) : (
            <>
              <ThemedText variant="title">{task.title}</ThemedText>

              <Card style={{ flexDirection: "row", flexWrap: "wrap", gap: 16 }}>
                <DetailField label="Project" value={projectName} />
                <DetailField label="Assignee" value={staffNames.get(task.assignee_id) ?? "Unassigned"} />
                <DetailField label="Priority" value={task.priority} />
                <DetailField
                  label="Due date"
                  value={task.due_date ? formatDate(task.due_date) : "—"}
                />
              </Card>

              {isOverdue(task) && (
                <ThemedText style={{ color: colors.destructive, fontSize: 13, fontFamily: fonts.sansSemiBold }}>
                  Overdue
                </ThemedText>
              )}

              {canManageTasks(permissions) ? (
                <View style={{ gap: 8 }}>
                  <ThemedText variant="label">Status</ThemedText>
                  <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
                    {STATUS_OPTIONS.map((status) => {
                      const isCurrent = status === task.status

                      return (
                        <Pressable
                          key={status}
                          onPress={() => handleStatusChange(status)}
                          disabled={isCurrent || updatingStatus}
                          style={{
                            paddingVertical: 8,
                            paddingHorizontal: 14,
                            borderWidth: 1,
                            borderColor: isCurrent
                              ? colors.fxAccent
                              : `rgba(${colors.ink.join(", ")}, 0.16)`,
                            backgroundColor: isCurrent ? colors.fxTint : "transparent",
                            opacity: updatingStatus && !isCurrent ? 0.5 : 1,
                          }}
                        >
                          <ThemedText
                            style={{
                              fontSize: 13,
                              color: isCurrent ? colors.fxDeep : colors.fxText,
                            }}
                          >
                            {TASK_STATUS_LABEL[status]}
                          </ThemedText>
                        </Pressable>
                      )
                    })}
                  </View>
                  {actionError && (
                    <ThemedText style={{ color: colors.destructive, fontSize: 12 }}>
                      {actionError}
                    </ThemedText>
                  )}
                </View>
              ) : (
                <Badge label={TASK_STATUS_LABEL[task.status]} tone={TASK_STATUS_TONE[task.status]} />
              )}
            </>
          )}
        </ScrollView>
      </SafeAreaView>
    </View>
  )
}
