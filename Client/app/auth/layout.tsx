import Image from "next/image"
import Link from "next/link"
import { Corners } from "@/components/Corners"
import { ThemeToggle } from "@/components/ThemeToggle"
import Logo from "@/public/Logo.png"

const formBg = {
  backgroundImage:
    "radial-gradient(circle at 0% 0%, rgba(245,166,35,.22), transparent 40%), radial-gradient(circle at 0% 100%, rgba(43,168,198,.22), transparent 42%), linear-gradient(rgba(var(--ink),.05) 1px, transparent 1px), linear-gradient(90deg, rgba(var(--ink),.05) 1px, transparent 1px)",
  backgroundSize: "100% 100%, 100% 100%, 40px 40px, 40px 40px",
}

const panelBg = {
  backgroundImage:
    "radial-gradient(circle at 100% 0%, rgba(228,42,46,.18), transparent 42%), radial-gradient(circle at 100% 100%, rgba(28,126,155,.22), transparent 44%), linear-gradient(rgba(var(--ink),.05) 1px, transparent 1px), linear-gradient(90deg, rgba(var(--ink),.05) 1px, transparent 1px)",
  backgroundSize: "100% 100%, 100% 100%, 40px 40px, 40px 40px",
}

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="flex min-h-screen flex-wrap">
      <main
        className="relative flex min-h-screen flex-[1_1_460px] flex-col bg-[var(--fx-bg)] p-[clamp(24px,3vw,40px)]"
        style={formBg}
      >
        <header className="flex items-center justify-between gap-4">
          <Link
            href="/"
            className="flex items-center gap-2.5 text-[var(--fx-text)] hover:text-[var(--fx-text)]"
            aria-label="Ferra home"
          >
            <Image
              src={Logo}
              alt="Ferra logo"
              width={34}
              height={34}
              priority
              className="h-[34px] w-auto"
            />
            <span className="wordmark">Ferra</span>
          </Link>
          <ThemeToggle />
        </header>

        <div className="flex flex-1 items-center justify-center py-12">
          <div className="w-full max-w-[360px]">{children}</div>
        </div>

        <footer className="text-xs text-[rgba(var(--ink),.55)]">
          © 2026 Ferra. All rights reserved.
        </footer>
      </main>

      <aside
        className="relative flex min-h-[560px] flex-[1_1_460px] flex-col items-center justify-center gap-14 overflow-hidden border-l border-[rgba(var(--ink),.12)] bg-[var(--fx-panel)] p-[clamp(32px,5vw,72px)]"
        style={panelBg}
      >
        <div aria-hidden className="relative aspect-square w-[min(260px,52%)]">
          {/* Top half of the circle */}
          <div className="absolute inset-x-0 top-0 h-1/2 rounded-t-full bg-[linear-gradient(45deg,#facc15,#ef4444,#7dd3fc,#22d3ee)]" />

          {/* Bottom half (blurred shadow/reflection) */}
          <div className="absolute inset-x-[4%] top-1/2 h-[46%] rounded-b-full bg-[linear-gradient(45deg,#facc15,#ef4444,#7dd3fc,#22d3ee)] opacity-55 blur-[22px]" />

          {/* Divider line */}
          <div
            className="absolute -inset-x-[30%] top-1/2 h-px"
            style={{
              background:
                "linear-gradient(90deg, transparent, rgba(var(--ink),.35) 30%, rgba(var(--ink),.35) 70%, transparent)",
            }}
          />
          <div className="pointer-events-none absolute -inset-3">
            <Corners />
          </div>
        </div>
        <div className="max-w-[440px] text-center">
          <span className="eyebrow mb-3.5">Ferra portal</span>
          <h2 className="mb-4 text-[clamp(28px,3.2vw,40px)] leading-[1.1] tracking-[.01em] text-balance uppercase">
            We run the tech your company runs on.
          </h2>
          <p className="m-0 text-[15px] leading-relaxed text-pretty text-[rgba(var(--ink),.72)]">
            Software and infrastructure, built for everyone who runs on it —
            projects, billing and access in one place.
          </p>
        </div>
      </aside>
    </div>
  )
}
