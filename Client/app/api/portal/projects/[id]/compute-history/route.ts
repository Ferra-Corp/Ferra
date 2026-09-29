import { authenticatedFetch } from "@/_lib/Server/authenticatedFetch"
import { respond } from "@/_lib/Server/respond"

export async function GET(
  _request: Request,
  ctx: RouteContext<"/api/portal/projects/[id]/compute-history">
) {
  const { id } = await ctx.params,
    result = await authenticatedFetch(`/project/${id}/compute-history`, {
      method: "GET",
    })

  return respond(result)
}
