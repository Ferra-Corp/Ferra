import { backendFetch } from "@/_lib/Server/backend"
import { respond } from "@/_lib/Server/respond"

export async function GET(
  _request: Request,
  ctx: RouteContext<"/api/public/team/[id]">
) {
  const { id } = await ctx.params,
    result = await backendFetch(`/team/${id}`, { method: "GET" })

  return respond(result)
}
