"use client"

import Image from "next/image"
import Link from "next/link"
import { Menu } from "lucide-react"
import Logo from "@/public/Logo.png"

// Visible only below `lg` (1024px) — at `lg` and above this is `hidden` and
// the persistent desktop <aside> sidebar takes over, unchanged. Everything
// beyond opening the menu (nav groups, account, theme, logout) lives inside
// the drawer the hamburger opens, not here — this bar stays minimal.
export function MobileTopBar({
  homeHref,
  onOpenMenu,
}: {
  homeHref: string
  onOpenMenu: () => void
}) {
  return (
    <div className="sticky top-4 z-40 mx-4 mb-4 flex items-center justify-between gap-3 rounded-xl border border-[rgba(var(--ink),.12)] bg-[var(--fx-bg)] px-4 py-3 shadow-sm lg:hidden print:hidden">
      <button
        type="button"
        onClick={onOpenMenu}
        aria-label="Open menu"
        className="flex h-8 w-8 items-center justify-center rounded-full text-[rgba(var(--ink),.6)] transition-colors hover:bg-[rgba(var(--ink),.07)] hover:text-[var(--fx-text)]"
      >
        <Menu className="h-5 w-5" />
      </button>
      <Link href={homeHref} className="flex items-center gap-2 text-[var(--fx-text)]">
        <Image
          src={Logo}
          alt="Ferra logo"
          width={26}
          height={26}
          className="h-[26px] w-auto shrink-0"
        />
        <span className="wordmark">Ferra</span>
      </Link>
      <span aria-hidden className="h-8 w-8" />
    </div>
  )
}
