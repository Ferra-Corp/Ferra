import { backendFetch } from "@/_lib/Server/backend"
import { respond } from "@/_lib/Server/respond"

export async function GET(
  _request: Request,
  ctx: RouteContext<"/api/public/currencies/[code]">
) {
  const { code } = await ctx.params,
    result = await backendFetch(`/currency/${code}`, { method: "GET" })

  return respond(result)
}
