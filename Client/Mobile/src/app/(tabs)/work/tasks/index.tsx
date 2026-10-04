import { useMemo } from "react"
import { ActivityIndicator, SectionList, View } from "react-native"
import { router } from "expo-router"
import { SafeAreaView } from "react-native-safe-area-context"
import { BackLink } from "@/components/ui/back-link"
import { EmptyState } from "@/components/ui/empty-state"
import { ListRow } from "@/components/ui/list-row"
import { ScreenBackground } from "@/components/ui/screen-background"
import { ThemedText } from "@/components/ui/themed-text"
import { useFerraTheme } from "@/hooks/use-theme"
import { useResourceList } from "@/hooks/use-resource"
import { useStaffDirectory } from "@/hooks/use-staff-directory"
import { isOverdue } from "@/lib/finance"
import { TASK_STATUS_LABEL, TASK_STATUS_TONE } from "@/lib/presentation"
import type { Project, Task } from "@/lib/types"

type TaskSection = { projectId: string; title: string; data: Task[] }

export default function TasksList() {
  const { colors } = useFerraTheme()
  const { data: tasks, loading, refreshing, error, refresh } = useResourceList<Task>("/task")
  const { data: projects } = useResourceList<Project>("/project")
  const { nameById: staffNames } = useStaffDirectory()

  const projectNames = useMemo(() => {
    const map = new Map<string, string>()

    for (const project of projects) map.set(project.id, project.name)

    return map
  }, [projects])

  // Overdue-first, then newest-first within each bucket, grouped by project,
  // groups sorted alphabetically — mirrors PortalTasks.tsx exactly.
  const sections = useMemo<TaskSection[]>(() => {
    const sorted = [...tasks].sort((a, b) => {
      const overdueDiff = Number(isOverdue(b)) - Number(isOverdue(a))

      if (overdueDiff !== 0) return overdueDiff

      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    })

    const byProject = new Map<string, Task[]>()

    for (const task of sorted) {
      const list = byProject.get(task.project_id)

      if (list) list.push(task)
      else byProject.set(task.project_id, [task])
    }

    return Array.from(byProject.entries())
      .map(([projectId, groupTasks]) => ({
        projectId,
        title: projectNames.get(projectId) ?? "Unknown project",
        data: groupTasks,
      }))
      .sort((a, b) => a.title.localeCompare(b.title))
  }, [tasks, projectNames])

  return (
    <View style={{ flex: 1, backgroundColor: colors.fxBg }}>
      <ScreenBackground />
      <SafeAreaView style={{ flex: 1 }}>
        <View style={{ paddingHorizontal: 20, paddingTop: 16, gap: 12 }}>
          <BackLink label="Back to Work" />
          <ThemedText variant="title">Tasks</ThemedText>
        </View>

        {loading ? (
          <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
            <ActivityIndicator color={colors.fxAccent} />
          </View>
        ) : error ? (
          <EmptyState message={error} />
        ) : (
          <SectionList
            sections={sections}
            keyExtractor={(item) => item.id}
            contentContainerStyle={{ padding: 20, gap: 10 }}
            onRefresh={refresh}
            refreshing={refreshing}
            stickySectionHeadersEnabled={false}
            ListEmptyComponent={<EmptyState message="No tasks yet." />}
            renderSectionHeader={({ section }) => (
              <ThemedText variant="heading" style={{ marginTop: 12, marginBottom: 6 }}>
                {section.title}
              </ThemedText>
            )}
            renderItem={({ item }) => (
              <ListRow
                title={item.title}
                subtitle={staffNames.get(item.assignee_id) ?? "Unassigned"}
                badgeLabel={TASK_STATUS_LABEL[item.status]}
                badgeTone={TASK_STATUS_TONE[item.status]}
                onPress={() => router.push(`/work/tasks/${item.id}`)}
              />
            )}
          />
        )}
      </SafeAreaView>
    </View>
  )
}
