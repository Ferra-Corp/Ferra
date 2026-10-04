import { authenticatedFetch } from "@/_lib/Server/authenticatedFetch"
import { respond } from "@/_lib/Server/respond"

export async function GET(request: Request) {
  const searchParams = new URL(request.url).searchParams,
    query = new URLSearchParams(),
    isActive = searchParams.get("is_active")

  if (isActive != null) query.set("is_active", isActive)

  const queryString = query.size > 0 ? `?${query.toString()}` : "",
    result = await authenticatedFetch(`/client${queryString}`, {
      method: "GET",
    })

  return respond(result)
}
