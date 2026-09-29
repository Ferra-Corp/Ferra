import { authenticatedFetch } from "@/_lib/Server/authenticatedFetch"
import { respond } from "@/_lib/Server/respond"

export async function GET(
  _request: Request,
  ctx: RouteContext<"/api/portal/testimonials/[id]">
) {
  const { id } = await ctx.params,
    result = await authenticatedFetch(`/testimonial/${id}`, { method: "GET" })

  return respond(result)
}

export async function PATCH(
  request: Request,
  ctx: RouteContext<"/api/portal/testimonials/[id]">
) {
  const { id } = await ctx.params,
    body = await request.json().catch(() => ({})),
    result = await authenticatedFetch(`/testimonial/${id}`, {
      method: "PATCH",
      body,
    })

  return respond(result)
}

export async function DELETE(
  _request: Request,
  ctx: RouteContext<"/api/portal/testimonials/[id]">
) {
  const { id } = await ctx.params,
    result = await authenticatedFetch(`/testimonial/${id}`, { method: "DELETE" })

  return respond(result)
}
