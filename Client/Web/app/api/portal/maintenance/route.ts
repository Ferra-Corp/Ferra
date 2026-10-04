import { authenticatedFetch } from "@/_lib/Server/authenticatedFetch"
import { respond } from "@/_lib/Server/respond"

const FILTER_KEYS = ["client_id", "project_id", "status"]

export async function GET(request: Request) {
  const searchParams = new URL(request.url).searchParams,
    query = new URLSearchParams()

  for (const key of FILTER_KEYS) {
    const value = searchParams.get(key)

    if (value != null) query.set(key, value)
  }

  const queryString = query.size > 0 ? `?${query.toString()}` : "",
    result = await authenticatedFetch(`/maintenance${queryString}`, {
      method: "GET",
    })

  return respond(result)
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({})),
    result = await authenticatedFetch("/maintenance", {
      method: "POST",
      body,
    })

  return respond(result)
}
