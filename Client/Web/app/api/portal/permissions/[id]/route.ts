import { authenticatedFetch } from "@/_lib/Server/authenticatedFetch"
import { respond } from "@/_lib/Server/respond"

export async function GET(
  _request: Request,
  ctx: RouteContext<"/api/portal/permissions/[id]">
) {
  const { id } = await ctx.params,
    result = await authenticatedFetch(`/permission/${id}`, { method: "GET" })

  return respond(result)
}

export async function PATCH(
  request: Request,
  ctx: RouteContext<"/api/portal/permissions/[id]">
) {
  const { id } = await ctx.params,
    body = await request.json().catch(() => ({})),
    result = await authenticatedFetch(`/permission/${id}`, {
      method: "PATCH",
      body: { description: body?.description },
    })

  return respond(result)
}
