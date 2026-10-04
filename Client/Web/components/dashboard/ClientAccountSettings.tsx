"use client"

import { useEffect } from "react"
import { useAuth } from "@/_lib/Contexts/AuthContext"
import { useClientProfile } from "@/_lib/Contexts/ClientProfileContext"
import { EditProfileModal } from "./EditProfileModal"
import {
  ChangePasswordSection,
  Section,
  TwoFactorSection,
} from "./AccountSecuritySettings"

function ProfileSection() {
  const { profile, loading, error, fetchProfile } = useClientProfile()

  useEffect(() => {
    fetchProfile()
    // Only on mount — updateProfile keeps this in sync afterwards.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  if (loading && !profile) {
    return (
      <Section title="Profile">
        <p className="text-[15px] text-[rgba(var(--ink),.65)]">Loading…</p>
      </Section>
    )
  }

  if (error || !profile) {
    return (
      <Section title="Profile">
        <p className="text-xs text-destructive">
          {error ?? "Could not load your profile."}
        </p>
      </Section>
    )
  }

  const fields: [string, string][] = [
    ["Company", profile.company_name],
    ["Contact name", profile.contact_name],
    ["Email", profile.email],
    ["Phone number", profile.phone_number ?? "—"],
  ]

  return (
    <Section title="Profile" action={<EditProfileModal profile={profile} />}>
      <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {fields.map(([label, value]) => (
          <div key={label}>
            <dt className="text-[12px] tracking-[.06em] text-[rgba(var(--ink),.5)] uppercase">
              {label}
            </dt>
            <dd className="mt-1 text-[15px] text-[var(--fx-text)]">{value}</dd>
          </div>
        ))}
      </dl>
    </Section>
  )
}

export function ClientAccountSettings() {
  const { session, loading } = useAuth()

  if (loading || session?.type !== "client") return null

  return (
    <div className="flex flex-col gap-6">
      <div>
        <span className="eyebrow">Account</span>
        <h1 className="text-2xl font-semibold text-[var(--fx-text)]">
          My Account
        </h1>
      </div>
      <ProfileSection />
      <ChangePasswordSection
        twoFactorConfigured={session.profile.two_factor_configured}
      />
      <TwoFactorSection configured={session.profile.two_factor_configured} />
    </div>
  )
}
