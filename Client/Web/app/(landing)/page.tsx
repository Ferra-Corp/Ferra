import Link from "next/link"
import { Corners } from "@/components/Corners"
import { ImageSlot } from "@/components/ImageSlot"
import { LivePulse } from "@/components/LivePulse"
import { Reveal } from "@/components/Reveal"
import { TestimonialCards } from "@/components/TestimonialCards"
import {
  CardGrid,
  InfoCard,
  SectionHead,
  WorkCard,
  muted,
} from "@/components/ui"
import { contacts } from "@/lib/contacts"
import { getPublishedTestimonials } from "@/_lib/Server/testimonials"
import { getPublishedProjects } from "@/_lib/Server/publicProjects"

const FEATURED_WORK_COUNT = 4

const stats = [
  { value: "4", label: "Core services" },
  { value: "1 mo", label: "Free trial" },
  { value: "24hrs", label: "Every day", small: true },
]

const services = [
  {
    title: "Web & product design",
    body: "Full-stack builds — web, mobile, and desktop — designed to be used, not just launched.",
  },
  {
    title: "Software engineering",
    body: "Full-stack builds — from public sites to internal tools running on production data.",
  },
  {
    title: "AI systems",
    body: "Copilots, automation, and workflows built into the tools your team already uses.",
  },
  {
    title: "Custom systems",
    body: "Purpose-built software for the parts of your business off-the-shelf tools can't reach.",
  },
  {
    title: "Data & analytics",
    body: "The health and status reporting underneath your billing, projects, and teams.",
  },
  {
    title: "Systems integration",
    body: "RBAC, billing, and legacy migrations, wired into one coherent stack.",
  },
]

const phases = [
  {
    meta: "Phase 01 — 1–2 weeks",
    title: "Discover",
    body: "We learn your business, users, and goals, then map exactly what to build and what it costs.",
  },
  {
    meta: "Phase 02 — 2–3 weeks",
    title: "Design",
    body: "Wireframes first, then polished screens you can click through before we write production code.",
  },
  {
    meta: "Phase 03 — Weekly ships",
    title: "Build",
    body: "Working software every week, in your hands to try. Real progress in a live app.",
  },
  {
    meta: "Phase 04 — Ongoing",
    title: "Launch & grow",
    body: "We ship to your users, keep it running, improving, and secure — and train your team to own it.",
  },
]

const principles = [
  {
    title: "01 · Engineers on the call",
    body: "The people who write your system are the people you talk to.",
  },
  {
    title: "02 · Ship weekly or explain why",
    body: "Working software in production every week. Momentum is a feature.",
  },
  {
    title: "03 · Boring technology, exciting outcomes",
    body: "Tools your team can hire for and run for a decade.",
  },
  {
    title: "04 · Built so you can run it without us",
    body: "Documentation, training, and handover from day one.",
  },
]

const statLabel = {
  fontSize: 12,
  color: muted(0.6),
  textTransform: "uppercase" as const,
  letterSpacing: ".04em",
}

export default async function HomePage() {
  const [testimonials, allProjects] = await Promise.all([
    getPublishedTestimonials(),
    getPublishedProjects(),
  ])
  const work = allProjects.slice(0, FEATURED_WORK_COUNT)
  const featuredProject = allProjects.find((p) => p.featured) ?? null

  return (
    <div className="container">
      <Reveal style={{ padding: "88px 0 56px" }}>
        <h1
          style={{
            fontSize: "clamp(42px,6.5vw,80px)",
            lineHeight: 1.05,
            letterSpacing: ".01em",
            textTransform: "uppercase",
            maxWidth: "18ch",
            marginBottom: 24,
          }}
        >
          We rebuild the systems your company runs on.
        </h1>
        <p
          style={{
            fontSize: 18,
            lineHeight: 1.6,
            maxWidth: 640,
            color: muted(0.85),
            margin: "0 0 32px",
          }}
        >
          Ferra designs and builds the software behind serious operations —
          public sites, internal portals, and the billing and access systems
          that keep them honest.
        </p>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          <Link href="/contact" className="btn btn-primary">
            Start a project
          </Link>
          <Link href="/services" className="btn btn-ghost">
            See our work
          </Link>
        </div>
      </Reveal>

      <Reveal style={{ padding: "0 0 56px" }}>
        <div
          className="frame"
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit,minmax(150px,1fr))",
          }}
        >
          <Corners />
          {stats.map((s) => (
            <div
              key={s.label}
              style={{
                padding: "20px 24px",
                borderRight: `1px solid ${muted(0.16)}`,
              }}
            >
              <div
                className="condensed"
                style={{ fontSize: s.small ? 20 : 26 }}
              >
                {s.value}
              </div>
              <div style={statLabel}>{s.label}</div>
            </div>
          ))}
          <div style={{ padding: "20px 24px" }}>
            <LivePulse>Live</LivePulse>
            <div style={statLabel}>FerraPOS</div>
          </div>
        </div>
      </Reveal>

      <Reveal style={{ padding: "32px 0 64px" }}>
        <SectionHead label="01 · What we do" />
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit,minmax(240px,1fr))",
            gap: 24,
          }}
        >
          {services.map((s) => (
            <div
              key={s.title}
              className="frame"
              style={{
                padding: 28,
                display: "flex",
                flexDirection: "column",
                gap: 12,
              }}
            >
              <Corners />
              <h3
                style={{
                  fontSize: 19,
                  letterSpacing: ".02em",
                  textTransform: "uppercase",
                }}
              >
                {s.title}
              </h3>
              <p
                style={{
                  fontSize: 14,
                  lineHeight: 1.6,
                  color: muted(0.8),
                  flex: 1,
                  margin: 0,
                }}
              >
                {s.body}
              </p>
              <Link
                href="/services"
                className="link-accent"
                style={{ fontSize: 13, fontWeight: 600 }}
              >
                Learn more →
              </Link>
            </div>
          ))}
        </div>
      </Reveal>

      <Reveal style={{ padding: "16px 0 64px" }}>
        <SectionHead label="02 · From idea to launch" />
        <CardGrid>
          {phases.map((p) => (
            <InfoCard key={p.title} {...p} />
          ))}
        </CardGrid>
      </Reveal>

      {featuredProject && (
        <Reveal style={{ padding: "16px 0 64px" }}>
          <SectionHead label="03 · Featured product" />
          <div className="frame split split-5-7" style={{ padding: 28 }}>
            <Corners />
            <ImageSlot
              src={featuredProject.photo_url ?? undefined}
              ratio="16/9"
              placeholder={`Drop a ${featuredProject.name} shot`}
              alt={featuredProject.name}
            />
            <div>
              {featuredProject.public_category && (
                <div
                  style={{
                    display: "flex",
                    gap: 8,
                    flexWrap: "wrap",
                    marginBottom: 12,
                  }}
                >
                  <span className="tag">{featuredProject.public_category}</span>
                </div>
              )}
              <h3
                style={{
                  fontSize: 22,
                  letterSpacing: ".02em",
                  textTransform: "uppercase",
                  marginBottom: 12,
                }}
              >
                {featuredProject.name}
              </h3>
              {featuredProject.public_tagline && (
                <p
                  style={{
                    fontSize: 15,
                    lineHeight: 1.7,
                    color: muted(0.8),
                    maxWidth: "56ch",
                    margin: "0 0 18px",
                  }}
                >
                  {featuredProject.public_tagline}
                </p>
              )}
              <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
                {featuredProject.public_url && (
                  <a
                    href={featuredProject.public_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-primary btn-sm"
                  >
                    Visit site →
                  </a>
                )}
                <Link href="/projects" className="btn btn-ghost btn-sm">
                  See more work
                </Link>
              </div>
            </div>
          </div>
        </Reveal>
      )}

      <Reveal style={{ padding: "16px 0 64px" }}>
        <SectionHead label="04 · Selected work" ruleMargin="0 0 20px" />
        <p
          style={{
            fontSize: 15,
            lineHeight: 1.6,
            color: muted(0.8),
            maxWidth: "62ch",
            margin: "0 0 28px",
          }}
        >
          One stack powers every surface below — the public site, the internal
          portal, and the client view — sharing one auth system and one data
          model, no duct tape between them.
        </p>
        {work.length === 0 ? (
          <p style={{ fontSize: 14, color: muted(0.6) }}>
            Case studies are on their way.
          </p>
        ) : (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit,minmax(260px,1fr))",
              gap: 24,
            }}
          >
            {work.map((w) => (
              <WorkCard
                key={w.id}
                tag={w.public_category}
                title={w.name}
                body={w.public_tagline}
                placeholder={`Drop a ${w.name} shot`}
                src={w.photo_url}
                href={w.public_url}
              />
            ))}
          </div>
        )}
      </Reveal>

      <Reveal style={{ padding: "16px 0 64px" }}>
        <SectionHead label="05 · How we work" ruleMargin="0 0 8px" />
        <p
          style={{
            fontSize: 15,
            lineHeight: 1.6,
            color: muted(0.8),
            maxWidth: "56ch",
            margin: "0 0 28px",
          }}
        >
          Four principles, non-negotiable. They&apos;re why clients stay after
          the launch party.
        </p>
        <CardGrid>
          {principles.map((p) => (
            <InfoCard key={p.title} {...p} />
          ))}
        </CardGrid>
      </Reveal>

      <Reveal style={{ padding: "16px 0 64px" }}>
        <SectionHead
          label="06 · Trusted by teams like yours"
          ruleMargin="0 0 24px"
        />
        {testimonials.length > 0 && (
          <div style={{ marginTop: 32 }}>
            <TestimonialCards testimonials={testimonials} />
          </div>
        )}
      </Reveal>

      <Reveal className="cta-band" style={{ padding: "16px 0 32px" }}>
        <div>
          <span className="eyebrow" style={{ marginBottom: 8 }}>
            About Ferra
          </span>
          <h2
            style={{
              fontSize: 24,
              letterSpacing: ".02em",
              textTransform: "uppercase",
              marginBottom: 10,
            }}
          >
            A small team that ships big.
          </h2>
          <p
            style={{
              fontSize: 15,
              color: muted(0.8),
              margin: "0 0 14px",
              maxWidth: "52ch",
            }}
          >
            Engineers, designers, and product thinkers — no account managers, no
            layers. You talk to the people building your product.
          </p>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <span className="tag-outline">100% engineer-led</span>
            <span className="tag-outline">Nairobi, Kenya</span>
          </div>
        </div>
        <Link href="/about" className="btn btn-ghost">
          More about us →
        </Link>
      </Reveal>

      <Reveal className="cta-band">
        <div>
          <h2
            style={{
              fontSize: 26,
              letterSpacing: ".02em",
              textTransform: "uppercase",
              marginBottom: 8,
            }}
          >
            Ready to rebuild it properly?
          </h2>
          <p
            style={{
              fontSize: 15,
              color: muted(0.8),
              margin: "15px 0 10px",
              maxWidth: "52ch",
            }}
          >
            Tell us what&apos;s breaking and what it needs to do instead.
            We&apos;ll tell you exactly how we&apos;d approach it.
          </p>
          <div
            style={{ display: "flex", gap: 20, flexWrap: "wrap", fontSize: 13 }}
          >
            {contacts.map((c) => (
              <span key={c.tel} style={{ marginTop: 15 }}>
                <a
                  href={`tel:${c.tel}`}
                  className="link-accent"
                  style={{ fontSize: 14 }}
                >
                  {c.phone}
                </a>
                <span style={{ display: "block", color: muted(0.55) }}>
                  {c.name}, {c.role}
                </span>
              </span>
            ))}
          </div>
        </div>
        <Link href="/contact" className="btn btn-primary">
          Start a project
        </Link>
      </Reveal>
    </div>
  )
}
