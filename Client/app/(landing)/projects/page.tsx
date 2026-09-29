import type { Metadata } from "next"
import Link from "next/link"
import { Corners } from "@/components/Corners"
import { Reveal } from "@/components/Reveal"
import { TestimonialCards } from "@/components/TestimonialCards"
import {
  CtaBand,
  PageHero,
  SectionHead,
  WorkCard,
} from "@/components/ui"
import { getPublishedTestimonials } from "@/_lib/Server/testimonials"
import FerraPOS from "@/public/FerraPOS.png"
import Jaykia from "@/public/JayKia.jpg"

export const metadata: Metadata = { title: "Projects" }

const projects = [
  {
    tag: "Own product",
    title: "FerraPOS",
    placeholder: "Drop a FerraPOS shot",
    body: "Cloud point-of-sale for Kenyan retail — M-Pesa payments, offline mode, credit sales, and full inventory in one subscription.",
    image: FerraPOS,
  },
  {
    tag: "Own product",
    title: "JayKia",
    placeholder: "Drop a JayKia shot",
    body: "A transport platform that gets travellers arriving at airports and railway stations to their booked stay or destination, arranged ahead of landing.",
    image: Jaykia,
  },
  {
    tag: "Case study",
    title: "Portal & billing rebuild",
    placeholder: "Drop a case study image",
    body: "A role-based internal portal replacing a spreadsheet-driven billing process, rolled up per client and project.",
    image: Jaykia,
  },
  {
    tag: "Case study",
    title: "Client-facing portal",
    placeholder: "Drop a case study image",
    body: "A restricted client view scoped to each account's own projects and invoices — no email required for a status update.",
    image: FerraPOS,
  },
  {
    tag: "Case study",
    title: "Legacy ERP migration",
    placeholder: "Drop a case study image",
    body: "Moving a decade of operations data off a broken ERP without stopping the business.",
    image: Jaykia,
  },
]

export default async function ProjectsPage() {
  const testimonials = await getPublishedTestimonials()

  return (
    <div className="container">
      <PageHero
        eyebrow="Projects"
        title="Work we've shipped."
        maxCh={20}
        lead="Products we've built and run ourselves, and systems we've built for clients running their own operations."
      />

      <Reveal style={{ padding: "0 0 64px" }}>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit,minmax(280px,1fr))",
            gap: 24,
          }}
        >
          {projects.map((p) => (
            <WorkCard src={p.image} key={p.title} {...p} />
          ))}
        </div>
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
