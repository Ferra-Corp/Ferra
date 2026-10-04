import { cookies } from "next/headers"

const ACCESS_COOKIE = "ferra_access_token",
  REFRESH_COOKIE = "ferra_refresh_token",
  ACCESS_MAX_AGE = 900,
  REFRESH_MAX_AGE = 604_800

const baseCookieOptions = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
}

export async function getAccessToken(): Promise<string | undefined> {
  const store = await cookies()

  return store.get(ACCESS_COOKIE)?.value
}

export async function getRefreshToken(): Promise<string | undefined> {
  const store = await cookies()

  return store.get(REFRESH_COOKIE)?.value
}

export async function setSessionCookies(
  accessToken: string,
  refreshToken: string
): Promise<void> {
  const store = await cookies()

  store.set(ACCESS_COOKIE, accessToken, {
    ...baseCookieOptions,
    maxAge: ACCESS_MAX_AGE,
  })
  store.set(REFRESH_COOKIE, refreshToken, {
    ...baseCookieOptions,
    maxAge: REFRESH_MAX_AGE,
  })
}

export async function setAccessTokenCookie(accessToken: string): Promise<void> {
  const store = await cookies()

  store.set(ACCESS_COOKIE, accessToken, {
    ...baseCookieOptions,
    maxAge: ACCESS_MAX_AGE,
  })
}

export async function clearSessionCookies(): Promise<void> {
  const store = await cookies()

  store.delete(ACCESS_COOKIE)
  store.delete(REFRESH_COOKIE)
}

// Sets tokens as cookies and strips them from the response when a payload carries them; passes through unchanged otherwise.
export async function finalizeAuthResult<T extends Record<string, unknown>>(
  data: T
): Promise<Omit<T, "access_token" | "refresh_token">> {
  if (
    typeof data?.access_token === "string" &&
    typeof data?.refresh_token === "string"
  ) {
    await setSessionCookies(data.access_token, data.refresh_token)
  }

  const { access_token, refresh_token, ...rest } = data as Record<
    string,
    unknown
  >

  return rest as Omit<T, "access_token" | "refresh_token">
}
