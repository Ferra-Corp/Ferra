import { backendFetch } from "@/_lib/Server/backend"
import { respond } from "@/_lib/Server/respond"

export async function GET() {
  const result = await backendFetch("/setting", { method: "GET" })

  return respond(result)
}
