import type { CSSProperties, ReactNode } from "react"
import { Corners } from "./Corners"
import { ImageSlot } from "./ImageSlot"
import { Reveal } from "./Reveal"
import { StaticImport } from "next/dist/shared/lib/get-img-props"

export const muted = (a: number) => `rgba(var(--ink), ${a})`

export function PageHero({
  eyebrow,
  title,
  lead,
  maxCh = 18,
}: {
  eyebrow: string
  title: string
  lead?: string
  maxCh?: number
}) {
  return (
    <Reveal style={{ padding: "88px 0 56px" }}>
      <span className="eyebrow" style={{ marginBottom: 14 }}>
        {eyebrow}
      </span>
      <h1
        style={{
          fontSize: "clamp(36px,5.5vw,60px)",
          lineHeight: 1.1,
          letterSpacing: ".01em",
          textTransform: "uppercase",
          maxWidth: `${maxCh}ch`,
          marginBottom: lead ? 20 : 0,
        }}
      >
        {title}
      </h1>
      {lead && (
        <p
          style={{
            fontSize: 17,
            lineHeight: 1.6,
            maxWidth: 640,
            color: muted(0.85),
            margin: 0,
          }}
        >
          {lead}
        </p>
      )}
    </Reveal>
  )
}

export function SectionHead({
  label,
  ruleMargin = "0 0 32px",
}: {
  label: string
  ruleMargin?: string
}) {
  return (
    <>
      <span className="eyebrow">{label}</span>
      <hr className="rule" style={{ margin: ruleMargin }} />
    </>
  )
}

export function InfoCard({
  title,
  body,
  meta,
}: {
  title: string
  body: string
  meta?: string
}) {
  return (
    <div className="frame" style={{ padding: 24 }}>
      <Corners />
      {meta && (
        <span
          style={{
            display: "block",
            fontSize: 11,
            letterSpacing: ".06em",
            textTransform: "uppercase",
            color: muted(0.55),
            marginBottom: 8,
          }}
        >
          {meta}
        </span>
      )}
      <h4
        style={{
          fontSize: 18,
          letterSpacing: ".02em",
          textTransform: "uppercase",
          marginBottom: 8,
        }}
      >
        {title}
      </h4>
      <p
        style={{ fontSize: 14, lineHeight: 1.6, color: muted(0.78), margin: 0 }}
      >
        {body}
      </p>
    </div>
  )
}

export function CardGrid({
  children,
  min = 220,
}: {
  children: ReactNode
  min?: number
}) {
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: `repeat(auto-fit,minmax(${min}px,1fr))`,
        gap: "clamp(20px,3vw,40px)",
      }}
    >
      {children}
    </div>
  )
}

export function CtaBand({
  title,
  body,
  action,
  style,
}: {
  title: string
  body: string
  action: ReactNode
  style?: CSSProperties
}) {
  return (
    <Reveal className="cta-band" style={style}>
      <div>
        <h2
          style={{
            fontSize: 26,
            letterSpacing: ".02em",
            textTransform: "uppercase",
            marginBottom: 8,
          }}
        >
          {title}
        </h2>
        <p
          style={{
            fontSize: 15,
            color: muted(0.8),
            margin: 0,
            maxWidth: "52ch",
          }}
        >
          {body}
        </p>
      </div>
      {action}
    </Reveal>
  )
}

export function WorkCard({
  tag,
  title,
  body,
  placeholder,
  src,
  href,
}: {
  tag?: string | null
  title: string
  body?: string | null
  placeholder: string
  src?: string | StaticImport | null
  href?: string | null
}) {
  const content = (
    <>
      <Corners />
      <ImageSlot placeholder={placeholder} src={src ?? undefined} alt={title} />
      {tag && <span className="tag">{tag}</span>}
      <h3
        style={{
          fontSize: 18,
          letterSpacing: ".02em",
          textTransform: "uppercase",
        }}
      >
        {title}
      </h3>
      {body && (
        <p
          style={{ fontSize: 14, lineHeight: 1.6, color: muted(0.8), margin: 0 }}
        >
          {body}
        </p>
      )}
    </>
  )

  const style: CSSProperties = {
    display: "flex",
    flexDirection: "column",
    gap: 14,
    padding: 20,
  }

  if (href)
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="frame"
        style={{ ...style, textDecoration: "none", color: "inherit" }}
      >
        {content}
      </a>
    )

  return (
    <div className="frame" style={style}>
      {content}
    </div>
  )
}
