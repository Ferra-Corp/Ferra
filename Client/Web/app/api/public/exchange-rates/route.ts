import { backendFetch } from "@/_lib/Server/backend"
import { respond } from "@/_lib/Server/respond"

const FILTER_KEYS = ["base_currency", "target_currency", "rate_date"]

export async function GET(request: Request) {
  const searchParams = new URL(request.url).searchParams,
    query = new URLSearchParams()

  for (const key of FILTER_KEYS) {
    const value = searchParams.get(key)

    if (value != null) query.set(key, value)
  }

  const queryString = query.size > 0 ? `?${query.toString()}` : "",
    result = await backendFetch(`/exchange-rate${queryString}`, {
      method: "GET",
    })

  return respond(result)
}
