import { authenticatedFetch } from "@/_lib/Server/authenticatedFetch"
import { respond } from "@/_lib/Server/respond"

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({})),
    result = await authenticatedFetch("/authentication/invite-client", {
      method: "POST",
      body,
    })

  return respond(result)
}
