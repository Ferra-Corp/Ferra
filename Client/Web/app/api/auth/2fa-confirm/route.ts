import { NextResponse } from "next/server"
import { backendFetch } from "@/_lib/Server/backend"
import { authenticatedFetch } from "@/_lib/Server/authenticatedFetch"
import { finalizeAuthResult, getAccessToken } from "@/_lib/Server/session"
import { respond } from "@/_lib/Server/respond"

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({})),
    accessToken = await getAccessToken()

  const result = accessToken
    ? await authenticatedFetch("/authentication/2fa-confirm", {
        method: "POST",
        body,
      })
    : await backendFetch("/authentication/2fa-confirm", {
        method: "POST",
        body,
      })

  if (!result.ok) return respond(result)

  const clientSafe = await finalizeAuthResult(
    result.data as Record<string, unknown>
  )

  return NextResponse.json(clientSafe, { status: result.status })
}
