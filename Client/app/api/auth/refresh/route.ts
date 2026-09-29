import { NextResponse } from "next/server"
import { backendFetch } from "@/_lib/Server/backend"
import { getRefreshToken, setAccessTokenCookie } from "@/_lib/Server/session"
import { respond } from "@/_lib/Server/respond"

export async function POST() {
  const refreshToken = await getRefreshToken()

  if (!refreshToken)
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 })

  const result = await backendFetch<{ access_token: string }>(
    "/authentication/refresh",
    { method: "POST", body: { refresh_token: refreshToken } }
  )

  if (!result.ok) return respond(result)

  await setAccessTokenCookie(result.data.access_token)

  return NextResponse.json({ refreshed: true })
}
