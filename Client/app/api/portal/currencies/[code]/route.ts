import { authenticatedFetch } from "@/_lib/Server/authenticatedFetch"
import { respond } from "@/_lib/Server/respond"

export async function PATCH(
  request: Request,
  ctx: RouteContext<"/api/portal/currencies/[code]">
) {
  const { code } = await ctx.params,
    body = await request.json().catch(() => ({})),
    result = await authenticatedFetch(`/currency/${code}`, {
      method: "PATCH",
      body,
    })

  return respond(result)
}

export async function DELETE(
  _request: Request,
  ctx: RouteContext<"/api/portal/currencies/[code]">
) {
  const { code } = await ctx.params,
    result = await authenticatedFetch(`/currency/${code}`, {
      method: "DELETE",
    })

  return respond(result)
}
