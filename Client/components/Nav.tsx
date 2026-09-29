"use client"

import Image from "next/image"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { ThemeToggle } from "./ThemeToggle"
import Logo from "@/public/Logo.png"
import {
  BriefcaseIcon,
  FolderIcon,
  HomeIcon,
  InfoIcon,
  MailIcon,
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
        </nav>
        <ThemeToggle />
      </div>
    </div>
  )
}
