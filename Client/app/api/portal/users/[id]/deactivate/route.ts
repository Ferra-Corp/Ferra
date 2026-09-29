import { authenticatedFetch } from "@/_lib/Server/authenticatedFetch"
import { respond } from "@/_lib/Server/respond"

export async function POST(
  _request: Request,
  ctx: RouteContext<"/api/portal/users/[id]/deactivate">
) {
  const { id } = await ctx.params,
    result = await authenticatedFetch(`/user/${id}/deactivate`, {
      method: "POST",
    })

  return respond(result)
}
