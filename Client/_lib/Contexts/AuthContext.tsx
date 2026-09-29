"use client"

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react"
import type {
  ChangePasswordDTO,
  ConfirmTwoFactorResult,
  DisableTwoFactorResult,
  EnrollTwoFactorResult,
  LoginResult,
  LogoutResult,
  RequestPasswordResetResult,
  ResetPasswordDTO,
  Session,
} from "@/_lib/Types/authentication.types"

type AuthContextValue = {
  session: Session | null
  loading: boolean
  loginStaff: (email: string, password: string) => Promise<LoginResult>
  loginClient: (email: string, password: string) => Promise<LoginResult>
  logout: () => Promise<void>
  refreshSession: () => Promise<void>
  acceptStaffInvite: (
    token: string,
    password: string,
    firstName: string,
    lastName: string
  ) => Promise<LoginResult>
  acceptClientInvite: (
    token: string,
    password: string,
    companyName: string,
    contactName: string
  ) => Promise<LoginResult>
  requestStaffPasswordReset: (
    email: string
  ) => Promise<RequestPasswordResetResult>
  requestClientPasswordReset: (
    email: string
  ) => Promise<RequestPasswordResetResult>
  resetPassword: (dto: ResetPasswordDTO) => Promise<LoginResult>
  changePassword: (dto: ChangePasswordDTO) => Promise<LoginResult>
  enrollTwoFactor: (setupToken?: string) => Promise<EnrollTwoFactorResult>
  confirmTwoFactor: (
    code: string,
    setupToken?: string
  ) => Promise<ConfirmTwoFactorResult>
  verifyTwoFactorChallenge: (
    challengeToken: string,
    code: string
  ) => Promise<LoginResult>
  disableTwoFactor: (code: string) => Promise<DisableTwoFactorResult>
  skipTwoFactorSetup: (setupToken: string) => Promise<Session>
}

const AuthContext = createContext<AuthContextValue | null>(null)

async function postJson<T>(path: string, body?: unknown): Promise<T> {
  const response = await fetch(path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    }),
    data = await response.json().catch(() => null)

  if (!response.ok) throw new Error(data?.error ?? "Request failed")

  return data as T
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(true)

  const refreshSession = useCallback(async () => {
    const response = await fetch("/api/auth/me", { cache: "no-store" }),
      data = await response.json().catch(() => ({ session: null }))

    setSession(data?.session ?? null)
  }, [])

  useEffect(() => {
    refreshSession().finally(() => setLoading(false))
    // Only on mount - session state is otherwise managed by the actions below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const loginStaff = useCallback(async (email: string, password: string) => {
    const result = await postJson<LoginResult>("/api/auth/staff-login", {
      email,
      password,
    })

    if ("profile" in result) setSession(result)

    return result
  }, [])

  const loginClient = useCallback(async (email: string, password: string) => {
    const result = await postJson<LoginResult>("/api/auth/client-login", {
      email,
      password,
    })

    if ("profile" in result) setSession(result)

    return result
  }, [])

  const logout = useCallback(async () => {
    await postJson<LogoutResult>("/api/auth/logout")
    setSession(null)
  }, [])

  const acceptStaffInvite = useCallback(
    async (
      token: string,
      password: string,
      firstName: string,
      lastName: string
    ) => {
      const result = await postJson<LoginResult>(
        "/api/auth/accept-staff-invite",
        {
          token,
          password,
          first_name: firstName,
          last_name: lastName,
        }
      )

      if ("profile" in result) setSession(result)

      return result
    },
    []
  )

  const acceptClientInvite = useCallback(
    async (
      token: string,
      password: string,
      companyName: string,
      contactName: string
    ) => {
      const result = await postJson<LoginResult>(
        "/api/auth/accept-client-invite",
        {
          token,
          password,
          company_name: companyName,
          contact_name: contactName,
        }
      )

      if ("profile" in result) setSession(result)

      return result
    },
    []
  )

  const requestStaffPasswordReset = useCallback(
    (email: string) =>
      postJson<RequestPasswordResetResult>("/api/auth/forgot-staff-password", {
        email,
      }),
    []
  )

  const requestClientPasswordReset = useCallback(
    (email: string) =>
      postJson<RequestPasswordResetResult>("/api/auth/forgot-client-password", {
        email,
      }),
    []
  )

  const resetPassword = useCallback(async (dto: ResetPasswordDTO) => {
    const result = await postJson<LoginResult>("/api/auth/reset-password", dto)

    if ("profile" in result) setSession(result)

    return result
  }, [])

  const changePassword = useCallback(async (dto: ChangePasswordDTO) => {
    const result = await postJson<LoginResult>("/api/auth/change-password", dto)

    if ("profile" in result) setSession(result)

    return result
  }, [])

  const enrollTwoFactor = useCallback(
    (setupToken?: string) =>
      postJson<EnrollTwoFactorResult>(
        "/api/auth/2fa-enroll",
        setupToken ? { setup_token: setupToken } : undefined
      ),
    []
  )

  const confirmTwoFactor = useCallback(
    async (code: string, setupToken?: string) => {
      const result = await postJson<ConfirmTwoFactorResult>(
        "/api/auth/2fa-confirm",
        { code, ...(setupToken ? { setup_token: setupToken } : {}) }
      )

      if ("profile" in result) setSession(result)

      return result
    },
    []
  )

  const verifyTwoFactorChallenge = useCallback(
    async (challengeToken: string, code: string) => {
      const result = await postJson<LoginResult>("/api/auth/2fa-verify", {
        challenge_token: challengeToken,
        code,
      })

      if ("profile" in result) setSession(result)

      return result
    },
    []
  )

  const disableTwoFactor = useCallback(async (code: string) => {
    const result = await postJson<DisableTwoFactorResult>(
      "/api/auth/2fa-disable",
      { code }
    )

    if ("profile" in result) setSession(result)

    return result
  }, [])

  const skipTwoFactorSetup = useCallback(async (setupToken: string) => {
    const result = await postJson<Session>("/api/auth/2fa-skip", {
      setup_token: setupToken,
    })

    setSession(result)

    return result
  }, [])

  const value: AuthContextValue = {
    session,
    loading,
    loginStaff,
    loginClient,
    logout,
    refreshSession,
    acceptStaffInvite,
    acceptClientInvite,
    requestStaffPasswordReset,
    requestClientPasswordReset,
    resetPassword,
    changePassword,
    enrollTwoFactor,
    confirmTwoFactor,
    verifyTwoFactorChallenge,
    disableTwoFactor,
    skipTwoFactorSetup,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext)

  if (!context) throw new Error("useAuth must be used within an AuthProvider")

  return context
}
