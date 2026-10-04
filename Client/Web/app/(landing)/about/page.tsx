import type { Metadata } from "next"
import Link from "next/link"
import { Corners } from "@/components/Corners"
import { ImageSlot } from "@/components/ImageSlot"
import { Reveal } from "@/components/Reveal"
import {
  CardGrid,
  CtaBand,
  InfoCard,
  SectionHead,
  muted,
} from "@/components/ui"
import FerraPOS from "@/public/FerraPOS.png"
import FoundingPhoto from "@/public/Founding-Photo.jpeg"

export const metadata: Metadata = { title: "About" }

const objectives = [
  {
    title: "Custom software",
    body: "Design and build software shaped to how a business actually works — for customers and companies alike, not just one or the other.",
  },
  {
    title: "Tailored systems",
    body: "Offer systems and workflows cut to the exact shape of the problem, not bent to fit an off-the-shelf template.",
  },
  {
    title: "Everyday problems",
    body: "Solve the small, overlooked frictions in daily operations that are easy to ignore and expensive to keep living with.",
  },
  {
    title: "Compounding reliability",
    body: "Build systems that get more dependable with age, not more fragile — no software that gets scarier to touch over time.",
  },
  {
    title: "Access at every scale",
    body: "Make serious software usable and affordable for teams of any size, not just the ones with an enterprise budget.",
  },
]

const headed = [
  {
    title: "01 · Grow with our clients",
    body: "Scale alongside the businesses we build for — bigger engagements, bigger impact, without losing the fit.",
  },
  {
    title: "02 · Ship the next one",
    body: "A new product every time we spot another everyday problem worth solving properly.",
  },
  {
    title: "03 · Support past launch",
    body: "Keep engagements running long after go-live, not just through it.",
  },
  {
    title: "04 · Room for everyone",
    body: "Take on bigger challenges without ever treating our smallest client as less of a priority than our largest.",
  },
]

const headerCell = {
  borderLeft: `1px solid ${muted(0.16)}`,
  padding: "12px 24px",
  fontSize: 13,
  letterSpacing: ".08em",
  textTransform: "uppercase" as const,
  fontWeight: 600,
  color: muted(0.7),
  whiteSpace: "nowrap" as const,
}

export default function AboutPage() {
  return (
    <div className="container">
      <Reveal style={{ padding: "88px 0 48px" }}>
        <span className="eyebrow" style={{ marginBottom: 14 }}>
          About Ferra
        </span>
        <h1
          style={{
            fontSize: "clamp(36px,5.5vw,60px)",
            lineHeight: 1.1,
            letterSpacing: ".01em",
            textTransform: "uppercase",
            maxWidth: "20ch",
            marginBottom: 20,
          }}
        >
          We treat software like infrastructure, not decoration.
        </h1>
        <p
          style={{
            fontSize: 17,
            lineHeight: 1.6,
            maxWidth: 640,
            color: muted(0.85),
            margin: 0,
          }}
        >
          Ferra exists because most companies&apos; internal tools are an
          afterthought and it shows — in billing errors, in staff who can&apos;t
          find their own tasks, in clients who have to email for a status
          update. We build the public site, the portal, and the client view as
          one considered system, not three separate scrambles.
        </p>
      </Reveal>

      <Reveal className="split split-7-5" style={{ padding: "16px 0 64px" }}>
        <div>
          <span className="eyebrow">Founding</span>
          <h2
            style={{
              fontSize: 26,
              letterSpacing: ".02em",
              textTransform: "uppercase",
              marginBottom: 16,
            }}
          >
            Where Ferra started
          </h2>
          <p
            style={{
              fontSize: 15,
              lineHeight: 1.7,
              color: muted(0.8),
              maxWidth: "52ch",
              margin: "0 0 14px",
            }}
          >
            Ferra began the way most infrastructure fixes do: watching a
            client&apos;s inventory numbers disagree with themselves across
            three systems that were never meant to talk to each other. The fix
            wasn&apos;t another spreadsheet — it was software built to actually
            fit how the business ran.
          </p>
          <p
            style={{
              fontSize: 15,
              lineHeight: 1.7,
              color: muted(0.8),
              maxWidth: "52ch",
              margin: 0,
            }}
          >
            That one project became the template for everything after it: look
            at what&apos;s actually breaking, then build the thing that fits —
            not the thing that&apos;s easiest to sell.
          </p>
        </div>
        <ImageSlot
          src={FoundingPhoto}
          placeholder="Drop a founding or workspace photo"
          ratio="4/5"
        />
      </Reveal>

      <Reveal style={{ padding: "16px 0 64px" }}>
        <SectionHead label="Objectives" />
        <div className="frame">
          <Corners />
          <header
            style={{
              display: "flex",
              flexWrap: "wrap",
              borderBottom: `1px solid ${muted(0.16)}`,
            }}
          >
            <span
              style={{
                flex: 1,
                minWidth: "16ch",
                padding: "12px 24px",
                fontSize: 13,
                lineHeight: 1.4,
                letterSpacing: ".08em",
                textTransform: "uppercase",
                fontWeight: 600,
              }}
            >
              Ferra — company objectives
            </span>
            <span style={headerCell}>Doc: OBJ-01</span>
            <span style={headerCell}>Count: 05</span>
          </header>
          <table
            style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}
          >
            <tbody>
              {objectives.map((o, i) => {
                const border =
                  i < objectives.length - 1
                    ? `1px solid ${muted(0.08)}`
                    : "none"
                return (
                  <tr key={o.title}>
                    <td
                      style={{
                        padding: "16px 0 16px 24px",
                        borderBottom: border,
                        fontSize: 13,
                        fontWeight: 600,
                        letterSpacing: ".08em",
                        color: "var(--fx-accent-ink)",
                        width: 60,
                        verticalAlign: "top",
                      }}
                    >
                      {String(i + 1).padStart(2, "0")}
                    </td>
                    <td
                      className="condensed"
                      style={{
                        padding: "16px 24px",
                        borderBottom: border,
                        fontSize: 17,
                        letterSpacing: ".02em",
                        textTransform: "uppercase",
                        width: "22%",
                        verticalAlign: "top",
                      }}
                    >
                      {o.title}
                    </td>
                    <td
                      style={{
                        padding: "16px 24px 16px 0",
                        borderBottom: border,
                        color: muted(0.8),
                        verticalAlign: "top",
                      }}
                    >
                      {o.body}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </Reveal>

      <Reveal style={{ padding: "16px 0 64px" }}>
        <SectionHead label="Current solutions" />
        <div className="frame split split-5-7" style={{ padding: 28 }}>
          <Corners />
          <ImageSlot
            src={FerraPOS}
            placeholder="Drop a FerraPOS product shot"
            alt="FerraPOS"
          />
          <div>
            <span className="tag" style={{ marginBottom: 12 }}>
              Live product
            </span>
            <h3
              style={{
                fontSize: 22,
                letterSpacing: ".02em",
                textTransform: "uppercase",
                marginBottom: 12,
              }}
            >
              FerraPOS
            </h3>
            <p
              style={{
                fontSize: 15,
                lineHeight: 1.7,
                color: muted(0.8),
                maxWidth: "56ch",
                margin: 0,
              }}
            >
              FerraPOS came directly out of objectives 01 and 03. We kept seeing
              custom-built inventory systems quietly disagree with each other
              the moment a business ran on more than one of them — with no solid
              cloud-based option to replace the mess. FerraPOS is our answer:
              one inventory and point-of-sale system, in the cloud, that stays
              consistent across every till and warehouse it touches.
            </p>
          </div>
        </div>
      </Reveal>

      <Reveal style={{ padding: "16px 0 64px" }}>
        <SectionHead label="Where we're headed" />
        <CardGrid>
          {headed.map((h) => (
            <InfoCard key={h.title} {...h} />
          ))}
        </CardGrid>
      </Reveal>

      <CtaBand
        title="Want to see how we work?"
        body="Meet the people who'll actually be on your project."
        action={
          <Link href="/team" className="btn btn-ghost">
            Meet the team
          </Link>
        }
      />
    </div>
  )
}
