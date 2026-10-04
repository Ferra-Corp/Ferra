"use client"

import { useEffect, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import {
  ChevronLeft,
  ChevronRight,
  LogOut,
  Settings,
  type LucideIcon,
} from "lucide-react"
import { useTheme } from "next-themes"
import { useAuth } from "@/_lib/Contexts/AuthContext"
import { MoonIcon, SunIcon } from "@/components/icons"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Drawer, DrawerContent } from "@/components/ui/drawer"
import Logo from "@/public/Logo.png"

export type SidebarItem = {
  href: string
  label: string
  icon: LucideIcon
  permissions?: string[]
}
export type SidebarGroup = { label: string; items: SidebarItem[] }

// Ferra's brand accent trio (matches the globe graphic on the auth screen) —
// cycled as subtle separators between nav groups.
const DIVIDER_COLORS = ["#ef4444", "#facc15", "#22d3ee"]

const COLLAPSE_STORAGE_KEY = "ferra-sidebar-collapsed"

function ThemeToggleButton() {
  const { resolvedTheme, setTheme } = useTheme()

  return (
    <button
      type="button"
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
      aria-label={
        resolvedTheme === "dark" ? "Switch to light mode" : "Switch to dark mode"
      }
      title="Toggle theme"
      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[rgba(var(--ink),.15)] text-[rgba(var(--ink),.6)] transition-colors hover:bg-[rgba(var(--ink),.07)] hover:text-[var(--fx-text)]"
    >
      <MoonIcon size={16} className="icon-moon" />
      <SunIcon size={16} className="icon-sun" />
    </button>
  )
}

function LogoutButton({
  collapsed,
  onConfirm,
}: {
  collapsed: boolean
  onConfirm: () => void
}) {
  const [open, setOpen] = useState(false)

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <button
            type="button"
            aria-label="Log out"
            title={collapsed ? "Log out" : undefined}
            className={`group flex h-8 shrink-0 items-center justify-center gap-2 overflow-hidden rounded-full border border-[rgba(var(--ink),.15)] text-[rgba(var(--ink),.6)] transition-colors hover:bg-[rgba(var(--ink),.07)] hover:text-destructive ${
              collapsed ? "w-8" : "w-8 px-2 hover:w-auto"
            }`}
          />
        }
      >
        <LogOut className="relative left-1.25 h-4 w-4 shrink-0" />
        {!collapsed && (
          <span className="max-w-0 overflow-hidden text-[13px] font-medium whitespace-nowrap transition-all duration-200 group-hover:max-w-[60px]">
            Log out
          </span>
        )}
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Log out?</DialogTitle>
          <DialogDescription>
            You’ll need to sign in again to access your account.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose render={<Button type="button" variant="outline" />}>
            Cancel
          </DialogClose>
          <Button type="button" variant="destructive" onClick={onConfirm}>
            Log out
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

// The actual nav content (logo, groups, account footer) — rendered inside
// either the desktop <aside> or the mobile <Drawer>, unchanged either way
// except `collapsed` (drawer never collapses) and `onNavigate` (drawer closes
// itself after a link is tapped; desktop has nothing to close).
function SidebarNavContent({
  groups,
  homeHref,
  accountHref,
  displayName,
  email,
  loading,
  collapsed,
  pathname,
  onNavigate,
  onLogout,
}: {
  groups: SidebarGroup[]
  homeHref: string
  accountHref: string
  displayName: string
  email: string
  loading: boolean
  collapsed: boolean
  pathname: string
  onNavigate?: () => void
  onLogout: () => void
}) {
  const initial = displayName.trim().charAt(0).toUpperCase() || "?"

  return (
    <>
      <Link
        href={homeHref}
        onClick={onNavigate}
        className={`flex shrink-0 items-center gap-3 px-6 py-5 text-[var(--fx-text)] hover:text-[var(--fx-text)] ${
          collapsed ? "justify-center px-0" : ""
        }`}
      >
        <Image
          src={Logo}
          alt="Ferra logo"
          width={30}
          height={30}
          className="h-[30px] w-auto shrink-0"
        />
        {!collapsed && (
          <>
            <span className="h-6 w-[3px] shrink-0 rounded-full bg-[rgba(var(--ink),.18)]" />
            <span className="wordmark">Ferra</span>
          </>
        )}
      </Link>

      <nav
        className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto px-3 pb-4"
        aria-label="Sidebar"
      >
        {groups.map((group, index) => (
          <div key={group.label}>
            {index > 0 && (
              <div
                aria-hidden
                className="mx-3 mb-4 h-[2px] rounded-full opacity-40"
                style={{
                  backgroundColor:
                    DIVIDER_COLORS[index % DIVIDER_COLORS.length],
                }}
              />
            )}
            <div className="mb-5">
              {!collapsed && (
                <span className="eyebrow px-3">{group.label}</span>
              )}
              <ul className="flex flex-col gap-0.5">
                {group.items.map((item) => {
                  const active = pathname === item.href
                  const Icon = item.icon

                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        onClick={onNavigate}
                        aria-current={active ? "page" : undefined}
                        title={item.label}
                        className={`flex w-full min-w-0 items-center gap-2.5 rounded-sm px-3 py-2 text-[14px] transition-colors ${
                          collapsed ? "justify-center px-0" : ""
                        } ${
                          active
                            ? "bg-[var(--fx-accent)] text-[#f2f2f3]"
                            : "text-[var(--fx-text)] hover:bg-[rgba(var(--ink),.07)]"
                        }`}
                      >
                        <Icon className="h-4 w-4 shrink-0" />
                        {!collapsed && (
                          <span className="truncate">{item.label}</span>
                        )}
                      </Link>
                    </li>
                  )
                })}
              </ul>
            </div>
          </div>
        ))}
      </nav>

      <div className="mx-3 mb-3 flex shrink-0 flex-col gap-3 rounded-xl border border-[rgba(var(--ink),.12)] bg-[rgba(var(--ink),.03)] p-3">
        <Link
          href={accountHref}
          onClick={onNavigate}
          title={collapsed ? displayName : undefined}
          className={`-m-1 flex items-center gap-2.5 rounded-sm p-1 transition-colors hover:bg-[rgba(var(--ink),.07)] ${
            collapsed ? "justify-center" : ""
          }`}
        >
          {loading ? (
            <>
              <span className="h-8 w-8 shrink-0 animate-pulse rounded-full bg-[rgba(var(--ink),.12)]" />
              {!collapsed && (
                <span className="flex flex-1 flex-col gap-1.5">
                  <span className="h-3 w-24 animate-pulse rounded-full bg-[rgba(var(--ink),.12)]" />
                  <span className="h-2.5 w-32 animate-pulse rounded-full bg-[rgba(var(--ink),.08)]" />
                </span>
              )}
            </>
          ) : (
            <>
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--fx-accent)] text-[13px] font-semibold text-[#f2f2f3]">
                {initial}
              </span>
              {!collapsed && (
                <>
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate text-[14px] font-medium text-[var(--fx-text)]">
                      {displayName}
                    </span>
                    <span className="truncate text-[12px] text-[rgba(var(--ink),.55)]">
                      {email}
                    </span>
                  </span>
                  <Settings className="h-4 w-4 shrink-0 text-[rgba(var(--ink),.5)]" />
                </>
              )}
            </>
          )}
        </Link>

        <div
          className={`flex items-center gap-2 ${collapsed ? "flex-col" : "justify-between"}`}
        >
          <ThemeToggleButton />
          <LogoutButton collapsed={collapsed} onConfirm={onLogout} />
        </div>
      </div>
    </>
  )
}

export function Sidebar({
  groups,
  homeHref,
  accountHref,
  displayName,
  email,
  loading,
  mobileNavOpen,
  onMobileNavOpenChange,
}: {
  groups: SidebarGroup[]
  homeHref: string
  accountHref: string
  displayName: string
  email: string
  loading: boolean
  mobileNavOpen: boolean
  onMobileNavOpenChange: (open: boolean) => void
}) {
  const pathname = usePathname()
  const router = useRouter()
  const { logout } = useAuth()
  const [collapsed, setCollapsed] = useState(false)

  useEffect(() => {
    try {
      if (localStorage.getItem(COLLAPSE_STORAGE_KEY) === "true")
        setCollapsed(true)
    } catch {
      // localStorage can be unavailable — collapse just falls back to expanded.
    }
  }, [])

  const toggleCollapsed = () => {
    setCollapsed((prev) => {
      const next = !prev
      try {
        localStorage.setItem(COLLAPSE_STORAGE_KEY, String(next))
      } catch {}
      return next
    })
  }

  const handleLogout = async () => {
    await logout()
    router.push("/auth/login")
  }

  return (
    <>
      <aside
        className={`sticky top-4 hidden h-[calc(100dvh-2rem)] shrink-0 flex-col rounded-xl border border-[rgba(var(--ink),.12)] bg-[var(--fx-bg)] shadow-sm transition-[width] duration-200 lg:flex print:hidden ${
          collapsed ? "w-20" : "w-64"
        }`}
      >
        <button
          type="button"
          onClick={toggleCollapsed}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          className="absolute top-7 -right-3 z-10 flex h-6 w-6 items-center justify-center rounded-full border border-[rgba(var(--ink),.15)] bg-[var(--fx-bg)] text-[rgba(var(--ink),.6)] shadow-sm transition-colors hover:bg-[rgba(var(--ink),.07)] hover:text-[var(--fx-text)] print:hidden"
        >
          {collapsed ? (
            <ChevronRight className="h-3.5 w-3.5" />
          ) : (
            <ChevronLeft className="h-3.5 w-3.5" />
          )}
        </button>

        <SidebarNavContent
          groups={groups}
          homeHref={homeHref}
          accountHref={accountHref}
          displayName={displayName}
          email={email}
          loading={loading}
          collapsed={collapsed}
          pathname={pathname}
          onLogout={handleLogout}
        />
      </aside>

      <Drawer
        open={mobileNavOpen}
        onOpenChange={onMobileNavOpenChange}
        swipeDirection="left"
      >
        <DrawerContent aria-label="Sidebar navigation">
          <SidebarNavContent
            groups={groups}
            homeHref={homeHref}
            accountHref={accountHref}
            displayName={displayName}
            email={email}
            loading={loading}
            collapsed={false}
            pathname={pathname}
            onNavigate={() => onMobileNavOpenChange(false)}
            onLogout={handleLogout}
          />
        </DrawerContent>
      </Drawer>
    </>
  )
}
