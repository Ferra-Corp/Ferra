import { backendFetch } from "./backend"
import type { SiteSetting } from "@/_lib/Types/setting.types"

export async function getSocialLinks() {
  const result = await backendFetch<SiteSetting[]>("/setting", {
    method: "GET",
  })
  const byKey = Object.fromEntries(
    (result.ok ? result.data : []).map((s) => [s.key, s.value])
  )

  return {
    linkedin: byKey["social_linkedin_url"] || null,
    x: byKey["social_x_url"] || null,
  }
}
