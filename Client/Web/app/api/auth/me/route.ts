import { NextResponse } from "next/server"
import { authenticatedFetch } from "@/_lib/Server/authenticatedFetch"
import type {
  ClientProfile,
  StaffProfile,
} from "@/_lib/Types/authentication.types"

type StaffClaims = { sub: string; type: "staff" } & Omit<StaffProfile, "id">
type ClientClaims = { sub: string; type: "client" } & Omit<ClientProfile, "id">
type Claims = StaffClaims | ClientClaims

export async function GET() {
  const claims = await authenticatedFetch<Claims>("/authentication/me", {
    method: "GET",
  })

  if (!claims.ok) return NextResponse.json({ session: null })

  if (claims.data.type == "staff") {
    const profile: StaffProfile = {
      id: claims.data.sub,
      email: claims.data.email,
      first_name: claims.data.first_name,
      last_name: claims.data.last_name,
      job_title: claims.data.job_title,
      roles: claims.data.roles,
      permissions: claims.data.permissions,
      two_factor_configured: claims.data.two_factor_configured,
    }

    return NextResponse.json({ session: { type: "staff", profile } })
  }

  const profile: ClientProfile = {
    id: claims.data.sub,
    email: claims.data.email,
    company_name: claims.data.company_name,
    contact_name: claims.data.contact_name,
    phone_number: claims.data.phone_number,
    two_factor_configured: claims.data.two_factor_configured,
  }

  return NextResponse.json({ session: { type: "client", profile } })
}
