import { authenticatedFetch } from "@/_lib/Server/authenticatedFetch"
import { respond } from "@/_lib/Server/respond"

export async function GET(
  _request: Request,
  ctx: RouteContext<"/api/portal/contact/[id]">
) {
  const { id } = await ctx.params,
    result = await authenticatedFetch(`/contact/${id}`, { method: "GET" })

  return respond(result)
}
