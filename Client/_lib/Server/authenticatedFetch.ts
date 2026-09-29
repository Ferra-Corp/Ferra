import { BackendResult, backendFetch } from "./backend"
import {
  clearSessionCookies,
  getAccessToken,
  getRefreshToken,
  setAccessTokenCookie,
} from "./session"

// Calls the backend with the current access token, transparently refreshing and retrying once on a 401.
export async function authenticatedFetch<T>(
  path: string,
  options: { method: string; body?: unknown }
): Promise<BackendResult<T>> {
  const accessToken = await getAccessToken()

  if (!accessToken)
    return { ok: false, status: 401, error: "Not authenticated" }

  const first = await backendFetch<T>(path, { ...options, token: accessToken })

  if (first.ok || first.status != 401) return first

  const refreshToken = await getRefreshToken()

  if (!refreshToken) {
    await clearSessionCookies()
    return first
  }

  const refreshed = await backendFetch<{ access_token: string }>(
    "/authentication/refresh",
    { method: "POST", body: { refresh_token: refreshToken } }
  )

  if (!refreshed.ok) {
    await clearSessionCookies()
    return first
  }

  await setAccessTokenCookie(refreshed.data.access_token)

  return backendFetch<T>(path, {
    ...options,
    token: refreshed.data.access_token,
  })
}
