import { authenticatedFetch } from "@/_lib/Server/authenticatedFetch"
import { respond } from "@/_lib/Server/respond"

export async function GET(request: Request) {
  const searchParams = new URL(request.url).searchParams,
    query = new URLSearchParams(),
    maintenanceId = searchParams.get("maintenance_id")

  if (maintenanceId != null) query.set("maintenance_id", maintenanceId)

  const queryString = query.size > 0 ? `?${query.toString()}` : "",
    result = await authenticatedFetch(`/maintenance-document${queryString}`, {
      method: "GET",
    })

  return respond(result)
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({})),
    result = await authenticatedFetch("/maintenance-document", {
      method: "POST",
      body,
    })

  return respond(result)
}
