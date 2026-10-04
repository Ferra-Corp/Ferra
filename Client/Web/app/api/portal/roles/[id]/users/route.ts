import { authenticatedFetch } from "@/_lib/Server/authenticatedFetch"
import { respond } from "@/_lib/Server/respond"

export async function GET(
  _request: Request,
  ctx: RouteContext<"/api/portal/roles/[id]/users">
) {
  const { id } = await ctx.params,
    result = await authenticatedFetch(`/role/${id}/users`, { method: "GET" })

  return respond(result)
}

export async function POST(
  request: Request,
  ctx: RouteContext<"/api/portal/roles/[id]/users">
) {
  const { id } = await ctx.params,
    body = await request.json().catch(() => ({})),
    result = await authenticatedFetch(`/role/${id}/users`, {
      method: "POST",
      body: { user_id: body?.user_id },
    })

  return respond(result)
}
