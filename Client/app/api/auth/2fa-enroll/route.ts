import { backendFetch } from "@/_lib/Server/backend"
import { authenticatedFetch } from "@/_lib/Server/authenticatedFetch"
import { getAccessToken } from "@/_lib/Server/session"
import { respond } from "@/_lib/Server/respond"

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({})),
    accessToken = await getAccessToken()

  const result = accessToken
    ? await authenticatedFetch("/authentication/2fa-enroll", {
        method: "POST",
        body,
      })
    : await backendFetch("/authentication/2fa-enroll", { method: "POST", body })

  return respond(result)
}
