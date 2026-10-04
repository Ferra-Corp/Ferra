import Image from "next/image"
import Link from "next/link"
import { contacts, EMAIL } from "@/lib/contacts"
import { LinkedInIcon, XIcon } from "./icons"
import Logo from "@/public/Logo.png"
import { getSocialLinks } from "@/_lib/Server/socialLinks"

const company = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/services", label: "Services" },
  { href: "/projects", label: "Projects" },
  { href: "/team", label: "Team" },
  { href: "/contact", label: "Contact" },
]
const resources = ["Careers", "Blog / Insights", "Privacy Policy", "Terms"]

const heading = {
  fontSize: 12,
  letterSpacing: ".08em",
  textTransform: "uppercase" as const,
  fontWeight: 600,
  color: "rgba(var(--ink), .55)",
  marginBottom: 4,
}
const col = { display: "flex", flexDirection: "column" as const, gap: 10 }

export async function Footer() {
  const social = await getSocialLinks()

  return (
    <footer
      style={{
        borderTop: "1px solid rgba(var(--ink), .16)",
        padding: "56px clamp(20px,5vw,64px) 32px",
      }}
    >
      <div style={{ maxWidth: 1180, margin: "0 auto" }}>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit,minmax(180px,1fr))",
            gap: 32,
            marginBottom: 40,
          }}
        >
          <div>
            <span
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                marginBottom: 10,
              }}
            >
              <Image
                src={Logo}
                alt="Ferra logo"
                width={30}
                height={30}
                style={{ height: 30, width: "auto" }}
              />
              <span className="wordmark" style={{ fontSize: 18 }}>
                Ferra
              </span>
            </span>
            <p
              style={{
                fontSize: 13,
                lineHeight: 1.6,
                color: "rgba(var(--ink), .7)",
                margin: 0,
                maxWidth: "26ch",
              }}
            >
              Software and infrastructure, built for everyone who runs on it.
            </p>
          </div>

          <div style={col}>
            <span style={heading}>Company</span>
            {company.map((l) => (
              <Link key={l.href} href={l.href} style={{ fontSize: 14 }}>
                {l.label}
              </Link>
            ))}
          </div>

          <div style={col}>
            <span style={heading}>Resources</span>
            {resources.map((r) => (
              <span
                key={r}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  fontSize: 14,
                  color: "rgba(var(--ink), .55)",
                }}
              >
                {r} <span className="soon">Soon</span>
              </span>
            ))}
          </div>

          <div style={col}>
            <span style={heading}>Connect</span>
            <a href={`mailto:${EMAIL}`} style={{ fontSize: 14 }}>
              {EMAIL}
            </a>
            {contacts.map((c) => (
              <a key={c.tel} href={`tel:${c.tel}`} style={{ fontSize: 13 }}>
                {c.phone}{" "}
                <span style={{ color: "rgba(var(--ink), .55)" }}>
                  — {c.short}, {c.role}
                </span>
              </a>
            ))}
            <span
              style={{
                fontSize: 13,
                color: "rgba(var(--ink), .55)",
                marginTop: 2,
              }}
            >
              Nairobi, Kenya
            </span>
            {(social.linkedin || social.x) && (
              <div style={{ display: "flex", gap: 14, marginTop: 2 }}>
                {social.linkedin && (
                  <a
                    href={social.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="LinkedIn"
                    style={{ display: "inline-flex", padding: 6 }}
                  >
                    <LinkedInIcon size={18} />
                  </a>
                )}
                {social.x && (
                  <a
                    href={social.x}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="X"
                    style={{ display: "inline-flex", padding: 6 }}
                  >
                    <XIcon size={18} />
                  </a>
                )}
              </div>
            )}
          </div>
        </div>
        <div
          style={{
            borderTop: "1px solid rgba(var(--ink), .16)",
            paddingTop: 20,
            fontSize: 12,
            color: "rgba(var(--ink), .55)",
          }}
        >
          © 2026 Ferra. All rights reserved.
        </div>
      </div>
    </footer>
  )
}
