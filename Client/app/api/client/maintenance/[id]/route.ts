import { authenticatedFetch } from "@/_lib/Server/authenticatedFetch"
import { respond } from "@/_lib/Server/respond"

export async function GET(
  _request: Request,
  ctx: RouteContext<"/api/client/maintenance/[id]">
) {
  const { id } = await ctx.params,
    result = await authenticatedFetch(`/maintenance/${id}`, {
      method: "GET",
    })

  return respond(result)
}
