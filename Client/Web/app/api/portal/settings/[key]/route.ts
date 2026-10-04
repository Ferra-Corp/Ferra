import { authenticatedFetch } from "@/_lib/Server/authenticatedFetch"
import { respond } from "@/_lib/Server/respond"

export async function PUT(
  request: Request,
  ctx: RouteContext<"/api/portal/settings/[key]">
) {
  const { key } = await ctx.params,
    body = await request.json().catch(() => ({})),
    result = await authenticatedFetch(`/setting/${key}`, {
      method: "PUT",
      body,
    })

  return respond(result)
}

export async function DELETE(
  _request: Request,
  ctx: RouteContext<"/api/portal/settings/[key]">
) {
  const { key } = await ctx.params,
    result = await authenticatedFetch(`/setting/${key}`, {
      method: "DELETE",
    })

  return respond(result)
}
