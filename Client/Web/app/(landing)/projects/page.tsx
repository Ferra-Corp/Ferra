import type { Metadata } from "next"
import Link from "next/link"
import { Reveal } from "@/components/Reveal"
import { TestimonialCards } from "@/components/TestimonialCards"
import {
  CtaBand,
  PageHero,
  SectionHead,
  WorkCard,
  muted,
} from "@/components/ui"
import { getPublishedTestimonials } from "@/_lib/Server/testimonials"
import { getPublishedProjects } from "@/_lib/Server/publicProjects"

export const metadata: Metadata = { title: "Projects" }

export default async function ProjectsPage() {
  const [testimonials, projects] = await Promise.all([
    getPublishedTestimonials(),
    getPublishedProjects(),
  ])

  return (
    <div className="container">
      <PageHero
        eyebrow="Projects"
        title="Work we've shipped."
        maxCh={20}
        lead="Products we've built and run ourselves, and systems we've built for clients running their own operations."
      />

      <Reveal style={{ padding: "0 0 64px" }}>
        {projects.length === 0 ? (
          <p style={{ fontSize: 14, color: muted(0.6) }}>
            Case studies are on their way.
          </p>
        ) : (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit,minmax(280px,1fr))",
              gap: 24,
            }}
          >
            {projects.map((p) => (
              <WorkCard
                key={p.id}
                tag={p.public_category}
                title={p.name}
                body={p.public_tagline}
                placeholder={`Drop a ${p.name} shot`}
                src={p.photo_url}
                href={p.public_url}
              />
            ))}
          </div>
        )}
      </Reveal>

      {testimonials.length > 0 && (
        <Reveal style={{ padding: "16px 0 64px" }}>
          <SectionHead label="What clients say" />
          <TestimonialCards testimonials={testimonials} />
        </Reveal>
      )}

      <CtaBand
        title="Have something like this in mind?"
        body="Tell us what's breaking and what it needs to do instead."
        action={
          <Link href="/contact" className="btn btn-primary">
            Start a project
          </Link>
        }
      />
    </div>
  )
}
