import type { Metadata } from "next"
import Link from "next/link"
import { ImageSlot } from "@/components/ImageSlot"
import { Reveal } from "@/components/Reveal"
import { CtaBand, PageHero, muted } from "@/components/ui"
import { backendFetch } from "@/_lib/Server/backend"
import type { TeamMember } from "@/_lib/Types/team.types"

export const metadata: Metadata = { title: "Team" }

async function getPublishedTeam(): Promise<TeamMember[]> {
  const result = await backendFetch<TeamMember[]>("/team", { method: "GET" })

  return result.ok ? result.data : []
}

export default async function TeamPage() {
  const team = await getPublishedTeam()

  return (
    <div className="container">
      <PageHero
        eyebrow="Team"
        title="The people building it."
        lead="Small enough that you'll know everyone on your project by name."
      />

      <Reveal style={{ padding: "0 0 88px" }}>
        {team.length === 0 ? (
          <p style={{ fontSize: 14, color: muted(0.6) }}>
            Team profiles are on their way.
          </p>
        ) : (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))",
              gap: 28,
            }}
          >
            {team.map((m) => (
              <div
                key={m.id}
                style={{ display: "flex", flexDirection: "column", gap: 12 }}
              >
                <ImageSlot
                  src={m.photo_url ?? undefined}
                  placeholder="Drop a headshot"
                  ratio="1/1"
                  alt={m.full_name}
                />
                <div>
                  <h4 style={{ fontSize: 17, letterSpacing: ".01em" }}>
                    {m.linkedin_url ? (
                      <a
                        href={m.linkedin_url}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {m.full_name}
                      </a>
                    ) : (
                      m.full_name
                    )}
                  </h4>
                  <span
                    style={{
                      display: "block",
                      fontSize: 13,
                      color: "var(--fx-accent-ink)",
                      fontWeight: 600,
                      margin: "2px 0 6px",
                    }}
                  >
                    {m.job_title}
                  </span>
                  {m.bio && (
                    <p
                      style={{
                        fontSize: 13,
                        lineHeight: 1.5,
                        color: muted(0.7),
                        margin: 0,
                      }}
                    >
                      {m.bio}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </Reveal>

      <CtaBand
        title="We're hiring, occasionally."
        body="Careers page is on its way — reach out in the meantime."
        action={
          <Link href="/contact" className="btn btn-ghost">
            Get in touch
          </Link>
        }
      />
    </div>
  )
}
