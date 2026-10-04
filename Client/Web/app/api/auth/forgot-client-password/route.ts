import { backendFetch } from "@/_lib/Server/backend"
import { respond } from "@/_lib/Server/respond"

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({})),
    result = await backendFetch("/authentication/forgot-client-password", {
      method: "POST",
      body,
    })

  return respond(result)
}
