import { View } from "react-native"
import { router } from "expo-router"
import { SafeAreaView } from "react-native-safe-area-context"
import { IconTile } from "@/components/ui/icon-tile"
import { ScreenBackground } from "@/components/ui/screen-background"
import { ThemedText } from "@/components/ui/themed-text"
import { useFerraTheme } from "@/hooks/use-theme"
import { useResourceList } from "@/hooks/use-resource"
import { useAuth } from "@/lib/auth-context"
import { isOverdue } from "@/lib/finance"
import {
  canViewClients,
  canViewMaintenance,
  canViewProjects,
  canViewProposals,
  canViewTasks,
} from "@/lib/permissions"
import type { Client, MaintenanceRecord, Project, Proposal, Task } from "@/lib/types"

export default function WorkHub() {
  const { colors } = useFerraTheme()
  const { session } = useAuth()
  const permissions = session?.profile.permissions ?? []

  const { data: projects } = useResourceList<Project>("/project", {
    enabled: canViewProjects(permissions),
  })
  const { data: tasks } = useResourceList<Task>("/task", {
    enabled: canViewTasks(permissions),
  })
  const { data: clients } = useResourceList<Client>("/client", {
    enabled: canViewClients(permissions),
  })
  const { data: proposals } = useResourceList<Proposal>("/proposal", {
    enabled: canViewProposals(permissions),
  })
  const { data: maintenance } = useResourceList<MaintenanceRecord>("/maintenance", {
    enabled: canViewMaintenance(permissions),
  })

  const activeProjects = projects.filter((p) => p.status === "active").length
  const overdueTasks = tasks.filter(isOverdue).length
  const activeClients = clients.filter((c) => c.is_active).length
  const sentProposals = proposals.filter((p) => p.status === "sent").length
  const activeMaintenance = maintenance.filter((m) => m.status === "active").length

  return (
    <View style={{ flex: 1, backgroundColor: colors.fxBg }}>
      <ScreenBackground />
      <SafeAreaView style={{ flex: 1 }}>
        <View style={{ flex: 1, padding: 20, gap: 16 }}>
          <View>
            <ThemedText variant="eyebrow">Work</ThemedText>
            <ThemedText variant="title">Projects &amp; clients</ThemedText>
          </View>

          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 12 }}>
            {canViewProjects(permissions) && (
              <IconTile
                icon="folder-open"
                label="Projects"
                summary={`${activeProjects} active`}
                onPress={() => router.push("/work/projects")}
              />
            )}
            {canViewTasks(permissions) && (
              <IconTile
                icon="check-square-o"
                label="Tasks"
                summary={`${overdueTasks} overdue`}
                onPress={() => router.push("/work/tasks")}
              />
            )}
            {canViewClients(permissions) && (
              <IconTile
                icon="building-o"
                label="Clients"
                summary={`${activeClients} active`}
                onPress={() => router.push("/work/clients")}
              />
            )}
            {canViewProposals(permissions) && (
              <IconTile
                icon="file-text-o"
                label="Proposals"
                summary={`${sentProposals} sent`}
                onPress={() => router.push("/work/proposals")}
              />
            )}
            {canViewMaintenance(permissions) && (
              <IconTile
                icon="wrench"
                label="Maintenance"
                summary={`${activeMaintenance} active`}
                onPress={() => router.push("/work/maintenance")}
              />
            )}
          </View>
        </View>
      </SafeAreaView>
    </View>
  )
}
