import { authenticatedFetch } from "@/_lib/Server/authenticatedFetch"
import { respond } from "@/_lib/Server/respond"

export async function PATCH(
  request: Request,
  ctx: RouteContext<"/api/client/proposals/[id]/respond">
) {
  const { id } = await ctx.params,
    body = await request.json().catch(() => ({})),
    result = await authenticatedFetch(`/proposal/${id}/respond`, {
      method: "PATCH",
      body,
    })

  return respond(result)
}
