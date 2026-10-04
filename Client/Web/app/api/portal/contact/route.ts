import { authenticatedFetch } from "@/_lib/Server/authenticatedFetch"
import { respond } from "@/_lib/Server/respond"

export async function GET() {
  const result = await authenticatedFetch("/contact", { method: "GET" })

  return respond(result)
}
