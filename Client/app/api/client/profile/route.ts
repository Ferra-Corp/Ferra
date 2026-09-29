import { authenticatedFetch } from "@/_lib/Server/authenticatedFetch"
import { respond } from "@/_lib/Server/respond"

async function resolveSelfId(): Promise<
  { ok: true; id: string } | { ok: false; status: number; error: string }
> {
  const session = await authenticatedFetch<{ sub: string }>(
    "/authentication/me",
    { method: "GET" }
  )

  if (!session.ok)
    return { ok: false, status: session.status, error: session.error }

  return { ok: true, id: session.data.sub }
}

export async function GET() {
  const self = await resolveSelfId()

  if (!self.ok) return respond(self)

  const result = await authenticatedFetch(`/client/${self.id}`, {
    method: "GET",
  })

  return respond(result)
}

export async function PATCH(request: Request) {
  const self = await resolveSelfId()

  if (!self.ok) return respond(self)

  const body = await request.json().catch(() => ({})),
    result = await authenticatedFetch(`/client/${self.id}`, {
      method: "PATCH",
      body,
    })

  return respond(result)
}
