import { authenticatedFetch } from "@/_lib/Server/authenticatedFetch"
import { respond } from "@/_lib/Server/respond"

export async function DELETE(
  _request: Request,
  ctx: RouteContext<"/api/portal/roles/[id]/users/[userId]">
) {
  const { id, userId } = await ctx.params,
    result = await authenticatedFetch(`/role/${id}/users/${userId}`, {
      method: "DELETE",
    })

  return respond(result)
}
