import jwt from "jsonwebtoken";
import {
  JWT_ACCESS_TOKEN,
  JWT_INVITE_TOKEN,
  JWT_PASSWORD_RESET_TOKEN,
  JWT_REFRESH_TOKEN,
  JWT_TWO_FACTOR_TOKEN,
} from "../Config/Env";

export type StaffTokenPayload = {
  sub: string;
  type: "staff";
  email: string;
  first_name: string;
  last_name: string;
  job_title: string | null;
  roles: string[];
  permissions: string[];
  two_factor_configured: boolean;
  token_version: number;
};

export type ClientTokenPayload = {
  sub: string;
  type: "client";
  email: string;
  company_name: string;
  contact_name: string;
  phone_number: string | null;
  two_factor_configured: boolean;
  token_version: number;
};

export type SessionTokenPayload = StaffTokenPayload | ClientTokenPayload;

export type StaffInvitePayload = {
  account_type: "staff";
  email: string;
  role_id: string;
  invited_by: string;
};

export type ClientInvitePayload = {
  account_type: "client";
  email: string;
  invited_by: string;
};

export type InviteTokenPayload = StaffInvitePayload | ClientInvitePayload;

export type TwoFactorTokenPayload = {
  sub: string;
  type: "staff" | "client";
  purpose: "setup" | "challenge";
};

export type PasswordResetTokenPayload = {
  sub: string;
  type: "staff" | "client";
  purpose: "password_reset";
};

const ACCESS_TOKEN_EXPIRY = "15m",
  REFRESH_TOKEN_EXPIRY = "7d",
  INVITE_TOKEN_EXPIRY = "7d",
  TWO_FACTOR_TOKEN_EXPIRY = "10m",
  PASSWORD_RESET_TOKEN_EXPIRY = "30m";

function requireSecret(secret: string | undefined, name: string): string {
  if (!secret) throw new Error(`${name} must be configured`);

  return secret;
}

export function signAccessToken(payload: SessionTokenPayload): string {
  return jwt.sign(payload, requireSecret(JWT_ACCESS_TOKEN, "JWT_ACCESS_TOKEN"), {
    expiresIn: ACCESS_TOKEN_EXPIRY,
  });
}

export function signRefreshToken(payload: SessionTokenPayload): string {
  return jwt.sign(
    payload,
    requireSecret(JWT_REFRESH_TOKEN, "JWT_REFRESH_TOKEN"),
    { expiresIn: REFRESH_TOKEN_EXPIRY },
  );
}

export function verifyAccessToken(token: string): SessionTokenPayload {
  return jwt.verify(
    token,
    requireSecret(JWT_ACCESS_TOKEN, "JWT_ACCESS_TOKEN"),
  ) as SessionTokenPayload;
}

export function verifyRefreshToken(token: string): SessionTokenPayload {
  return jwt.verify(
    token,
    requireSecret(JWT_REFRESH_TOKEN, "JWT_REFRESH_TOKEN"),
  ) as SessionTokenPayload;
}

export function signInviteToken(payload: InviteTokenPayload): string {
  return jwt.sign(payload, requireSecret(JWT_INVITE_TOKEN, "JWT_INVITE_TOKEN"), {
    expiresIn: INVITE_TOKEN_EXPIRY,
  });
}

export function verifyInviteToken(token: string): InviteTokenPayload {
  return jwt.verify(
    token,
    requireSecret(JWT_INVITE_TOKEN, "JWT_INVITE_TOKEN"),
  ) as InviteTokenPayload;
}

export function signTwoFactorToken(payload: TwoFactorTokenPayload): string {
  return jwt.sign(
    payload,
    requireSecret(JWT_TWO_FACTOR_TOKEN, "JWT_TWO_FACTOR_TOKEN"),
    { expiresIn: TWO_FACTOR_TOKEN_EXPIRY },
  );
}

export function verifyTwoFactorToken(token: string): TwoFactorTokenPayload {
  return jwt.verify(
    token,
    requireSecret(JWT_TWO_FACTOR_TOKEN, "JWT_TWO_FACTOR_TOKEN"),
  ) as TwoFactorTokenPayload;
}

export function signPasswordResetToken(
  payload: PasswordResetTokenPayload,
): string {
  return jwt.sign(
    payload,
    requireSecret(JWT_PASSWORD_RESET_TOKEN, "JWT_PASSWORD_RESET_TOKEN"),
    { expiresIn: PASSWORD_RESET_TOKEN_EXPIRY },
  );
}

export function verifyPasswordResetToken(
  token: string,
): PasswordResetTokenPayload {
  return jwt.verify(
    token,
    requireSecret(JWT_PASSWORD_RESET_TOKEN, "JWT_PASSWORD_RESET_TOKEN"),
  ) as PasswordResetTokenPayload;
}
