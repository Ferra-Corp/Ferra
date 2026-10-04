import { authenticatedFetch } from "@/_lib/Server/authenticatedFetch"
import { respond } from "@/_lib/Server/respond"

export async function GET(request: Request) {
  const searchParams = new URL(request.url).searchParams,
    isActive = searchParams.get("is_active"),
    query = isActive != null ? `?is_active=${isActive}` : "",
    result = await authenticatedFetch(`/user${query}`, { method: "GET" })

  return respond(result)
}
