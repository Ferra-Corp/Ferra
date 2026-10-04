const BACKEND_URL = process.env.BACKEND_URL

export type BackendResult<T> =
  | { ok: true; status: number; data: T }
  | { ok: false; status: number; error: string }

function requireBackendUrl(): string {
  if (!BACKEND_URL) throw new Error("BACKEND_URL is not configured")

  return BACKEND_URL
}

// The backend wraps every response as {success, message}, with message itself JSON.stringify'd.
function unwrapEnvelope(envelope: any): unknown {
  if (envelope == null || typeof envelope.message !== "string") return null

  try {
    return JSON.parse(envelope.message)
  } catch {
    return envelope.message
  }
}

export async function backendFetch<T>(
  path: string,
  options: { method: string; body?: unknown; token?: string }
): Promise<BackendResult<T>> {
  let response: Response

  try {
    response = await fetch(`${requireBackendUrl()}/api${path}`, {
      method: options.method,
      headers: {
        "Content-Type": "application/json",
        ...(options.token ? { Authorization: `Bearer ${options.token}` } : {}),
      },
      body:
        options.body !== undefined ? JSON.stringify(options.body) : undefined,
      cache: "no-store",
    })
  } catch {
    return { ok: false, status: 502, error: "Could not reach the backend" }
  }

  const envelope = await response.json().catch(() => null),
    payload = unwrapEnvelope(envelope)

  if (!response.ok || envelope?.success === false) {
    return {
      ok: false,
      status: response.status,
      error: typeof payload === "string" ? payload : "Request failed",
    }
  }

  return { ok: true, status: response.status, data: payload as T }
}
