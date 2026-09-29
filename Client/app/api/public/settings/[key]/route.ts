import { backendFetch } from "@/_lib/Server/backend"
import { respond } from "@/_lib/Server/respond"

export async function GET(
  _request: Request,
  ctx: RouteContext<"/api/public/settings/[key]">
) {
  const { key } = await ctx.params,
    result = await backendFetch(`/setting/${key}`, { method: "GET" })

  return respond(result)
}
