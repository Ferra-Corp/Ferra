import { NextResponse } from "next/server"
import { authenticatedFetch } from "@/_lib/Server/authenticatedFetch"
import { clearSessionCookies } from "@/_lib/Server/session"

export async function POST() {
  await authenticatedFetch("/authentication/logout", { method: "POST" })
  await clearSessionCookies()

  return NextResponse.json({ logged_out: true })
}
