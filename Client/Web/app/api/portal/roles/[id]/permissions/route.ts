import { authenticatedFetch } from "@/_lib/Server/authenticatedFetch"
import { respond } from "@/_lib/Server/respond"

export async function POST(
  request: Request,
  ctx: RouteContext<"/api/portal/roles/[id]/permissions">
) {
  const { id } = await ctx.params,
    body = await request.json().catch(() => ({})),
    result = await authenticatedFetch(`/role/${id}/permissions`, {
      method: "POST",
      body: { permission_id: body?.permission_id },
    })

  return respond(result)
}
