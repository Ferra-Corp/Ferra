import { backendFetch } from "@/_lib/Server/backend"
import { respond } from "@/_lib/Server/respond"

export async function GET() {
  const result = await backendFetch("/team", { method: "GET" })

  return respond(result)
}
