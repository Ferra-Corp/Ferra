import { authenticatedFetch } from "@/_lib/Server/authenticatedFetch"
import { respond } from "@/_lib/Server/respond"

export async function GET() {
  const result = await authenticatedFetch("/testimonial", { method: "GET" })

  return respond(result)
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({})),
    result = await authenticatedFetch("/testimonial", { method: "POST", body })

  return respond(result)
}
