import { backendFetch } from "./backend"
import type { PublicProject } from "@/_lib/Types/publicProject.types"

export async function getPublishedProjects(): Promise<PublicProject[]> {
  const result = await backendFetch<PublicProject[]>("/public-projects", {
    method: "GET",
  })

  return result.ok ? result.data : []
}
