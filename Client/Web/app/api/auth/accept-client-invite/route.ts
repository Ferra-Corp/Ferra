import { NextResponse } from "next/server"
import { backendFetch } from "@/_lib/Server/backend"
import { finalizeAuthResult } from "@/_lib/Server/session"
import { respond } from "@/_lib/Server/respond"

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({})),
    result = await backendFetch("/authentication/accept-client-invite", {
      method: "POST",
      body,
    })

  if (!result.ok) return respond(result)

  const clientSafe = await finalizeAuthResult(
    result.data as Record<string, unknown>
  )

  return NextResponse.json(clientSafe, { status: result.status })
}
