"use client"

import { useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { ThemeToggle } from "./ThemeToggle"
import { Drawer, DrawerContent } from "./ui/drawer"
import Logo from "@/public/Logo.png"
import {
  BriefcaseIcon,
  FolderIcon,
  HomeIcon,
  InfoIcon,
  MailIcon,
  MenuIcon,
  UsersIcon,
} from "./icons"

const links = [
  { href: "/", label: "Home", Icon: HomeIcon },
  { href: "/about", label: "About", Icon: InfoIcon },
  { href: "/services", label: "Services", Icon: BriefcaseIcon },
  { href: "/projects", label: "Projects", Icon: FolderIcon },
  { href: "/team", label: "Team", Icon: UsersIcon },
  { href: "/contact", label: "Contact", Icon: MailIcon },
]

export function Nav() {
  const pathname = usePathname()
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <div className="nav-shell">
      <div className="nav-row">
        <nav className="nav" aria-label="Main">
          <Link href="/" className="nav-brand">
            <Image
              src={Logo}
              alt="Ferra logo"
              width={36}
              height={36}
              priority
              style={{ height: 36, width: "auto" }}
            />
            <span className="wordmark">Ferra</span>
          </Link>
          <div className="nav-links">
            {links.map(({ href, label, Icon }) => {
              const active =
                href === "/" ? pathname === "/" : pathname.startsWith(href)
              return (
                <Link
                  key={href}
                  href={href}
                  className="nav-link"
                  aria-current={active ? "page" : undefined}
                  aria-label={label}
                >
                  <Icon />
                  {active && <span>{label}</span>}
                </Link>
              )
            })}
            <Link href="/contact" className="btn btn-primary nav-cta">
              Get in touch
            </Link>
          </div>
          <button
            type="button"
            className="nav-menu-btn"
            aria-label="Open menu"
            onClick={() => setMenuOpen(true)}
          >
            <MenuIcon />
          </button>
        </nav>
        <ThemeToggle />
      </div>

      <Drawer open={menuOpen} onOpenChange={setMenuOpen} swipeDirection="left">
        <DrawerContent aria-label="Site navigation">
          <div style={{ display: "flex", flexDirection: "column", gap: 4, padding: 16 }}>
            <Link
              href="/"
              onClick={() => setMenuOpen(false)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                padding: "10px 8px",
                marginBottom: 8,
                color: "var(--fx-text)",
              }}
            >
              <Image
                src={Logo}
                alt="Ferra logo"
                width={30}
                height={30}
                style={{ height: 30, width: "auto" }}
              />
              <span className="wordmark">Ferra</span>
            </Link>
            {links.map(({ href, label, Icon }) => {
              const active =
                href === "/" ? pathname === "/" : pathname.startsWith(href)
              return (
                <Link
                  key={href}
                  href={href}
                  onClick={() => setMenuOpen(false)}
                  aria-current={active ? "page" : undefined}
                  className="nav-drawer-link"
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                    padding: "12px 10px",
                    borderRadius: 10,
                    fontSize: 15,
                    fontWeight: 500,
                    color: active ? "var(--fx-accent-ink)" : "var(--fx-text)",
                    background: active ? "var(--fx-pill)" : "transparent",
                  }}
                >
                  <Icon size={18} />
                  {label}
                </Link>
              )
            })}
            <Link
              href="/contact"
              onClick={() => setMenuOpen(false)}
              className="btn btn-primary"
              style={{ marginTop: 12, textAlign: "center" }}
            >
              Get in touch
            </Link>
          </div>
        </DrawerContent>
      </Drawer>
    </div>
  )
}
