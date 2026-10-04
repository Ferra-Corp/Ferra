import { authenticatedFetch } from "@/_lib/Server/authenticatedFetch"
import { respond } from "@/_lib/Server/respond"

export async function DELETE(
  _request: Request,
  ctx: RouteContext<"/api/portal/roles/[id]/permissions/[permissionId]">
) {
  const { id, permissionId } = await ctx.params,
    result = await authenticatedFetch(
      `/role/${id}/permissions/${permissionId}`,
      { method: "DELETE" }
    )

  return respond(result)
}
