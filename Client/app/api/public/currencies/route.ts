import { backendFetch } from "@/_lib/Server/backend"
import { respond } from "@/_lib/Server/respond"

export async function GET(request: Request) {
  const searchParams = new URL(request.url).searchParams,
    isActive = searchParams.get("is_active"),
    query = isActive != null ? `?is_active=${isActive}` : "",
    result = await backendFetch(`/currency${query}`, { method: "GET" })

  return respond(result)
}
