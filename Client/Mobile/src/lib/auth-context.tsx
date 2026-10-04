import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type PropsWithChildren,
} from "react"
import { authenticatedFetch } from "./api"
import { backendFetch } from "./backend"
import { clearTokens, getAccessToken, setTokens } from "./token-store"
import type {
  ConfirmTwoFactorResult,
  EnrollTwoFactorResult,
  Session,
  StaffLoginResult,
  StaffTokenPayload,
  VerifyTwoFactorChallengeResult,
} from "./types"

type AuthContextValue = {
  session: Session | null
  loading: boolean
  loginStaff: (email: string, password: string) => Promise<StaffLoginResult>
  enrollTwoFactor: (setupToken: string) => Promise<EnrollTwoFactorResult>
  confirmTwoFactor: (
    code: string,
    setupToken: string
  ) => Promise<ConfirmTwoFactorResult>
  verifyTwoFactorChallenge: (
    challengeToken: string,
    code: string
  ) => Promise<VerifyTwoFactorChallengeResult>
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

function sessionFromTokenPayload(payload: StaffTokenPayload): Session {
  return {
    type: "staff",
    profile: {
      id: payload.sub,
      email: payload.email,
      first_name: payload.first_name,
      last_name: payload.last_name,
      job_title: payload.job_title,
      roles: payload.roles,
      permissions: payload.permissions,
      two_factor_configured: payload.two_factor_configured,
    },
  }
}

export function AuthProvider({ children }: PropsWithChildren) {
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    ;(async () => {
      const token = await getAccessToken()

      if (!token) {
        setLoading(false)
        return
      }

      const result = await authenticatedFetch<StaffTokenPayload>(
        "/authentication/me",
        { method: "GET" }
      )

      if (result.ok) setSession(sessionFromTokenPayload(result.data))
      else await clearTokens()

      setLoading(false)
    })()
  }, [])

  const loginStaff = useCallback(async (email: string, password: string) => {
    const result = await backendFetch<StaffLoginResult>(
      "/authentication/staff-login",
      { method: "POST", body: { email, password } }
    )

    if (!result.ok) throw new Error(result.error)

    return result.data
  }, [])

  const enrollTwoFactor = useCallback(async (setupToken: string) => {
    const result = await backendFetch<EnrollTwoFactorResult>(
      "/authentication/2fa-enroll",
      { method: "POST", body: { setup_token: setupToken } }
    )

    if (!result.ok) throw new Error(result.error)

    return result.data
  }, [])

  const confirmTwoFactor = useCallback(
    async (code: string, setupToken: string) => {
      const result = await backendFetch<ConfirmTwoFactorResult>(
        "/authentication/2fa-confirm",
        { method: "POST", body: { code, setup_token: setupToken } }
      )

      if (!result.ok) throw new Error(result.error)

      await setTokens(result.data.access_token, result.data.refresh_token)
      setSession({ type: "staff", profile: result.data.profile })

      return result.data
    },
    []
  )

  const verifyTwoFactorChallenge = useCallback(
    async (challengeToken: string, code: string) => {
      const result = await backendFetch<VerifyTwoFactorChallengeResult>(
        "/authentication/2fa-verify",
        { method: "POST", body: { challenge_token: challengeToken, code } }
      )

      if (!result.ok) throw new Error(result.error)

      await setTokens(result.data.access_token, result.data.refresh_token)
      setSession({ type: "staff", profile: result.data.profile })

      return result.data
    },
    []
  )

  const logout = useCallback(async () => {
    await authenticatedFetch("/authentication/logout", { method: "POST" })
    await clearTokens()
    setSession(null)
  }, [])

  const value: AuthContextValue = {
    session,
    loading,
    loginStaff,
    enrollTwoFactor,
    confirmTwoFactor,
    verifyTwoFactorChallenge,
    logout,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext)

  if (!context) throw new Error("useAuth must be used within an AuthProvider")

  return context
}
