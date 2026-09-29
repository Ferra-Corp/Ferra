import { authenticatedFetch } from "@/_lib/Server/authenticatedFetch"
import { respond } from "@/_lib/Server/respond"

export async function GET(
  _request: Request,
  ctx: RouteContext<"/api/client/payments/verify/[reference]">
) {
  const { reference } = await ctx.params,
    result = await authenticatedFetch(`/payment/verify/${reference}`, {
      method: "GET",
    })

  return respond(result)
}
