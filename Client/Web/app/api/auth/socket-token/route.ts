import { NextResponse } from "next/server"
import { authenticatedFetch } from "@/_lib/Server/authenticatedFetch"
import { getAccessToken } from "@/_lib/Server/session"

export async function GET() {
  const session = await authenticatedFetch("/authentication/me", {
    method: "GET",
  })

  if (!session.ok)
    return NextResponse.json(
      { error: session.error },
      { status: session.status }
    )

  const token = await getAccessToken()

  return NextResponse.json({ token })
}
