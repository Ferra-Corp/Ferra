"use client"

import { useEffect, useState } from "react"
import { usePathname } from "next/navigation"
import { ReactLenis, useLenis } from "lenis/react"
import { MotionConfig } from "motion/react"
import { SocketProvider } from "@/_lib/Contexts/SocketContext"
import { AuthProvider } from "@/_lib/Contexts/AuthContext"

function ScrollReset() {
  const lenis = useLenis()
  const pathname = usePathname()
  useEffect(() => {
    if (lenis) lenis.scrollTo(0, { immediate: true })
    else window.scrollTo(0, 0)
    // Only on route change — not when Lenis first initialises.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname])
  return null
}

export function Providers({ children }: { children: React.ReactNode }) {
  const [reducedMotion, setReducedMotion] = useState(false)

  useEffect(() => {
    setReducedMotion(
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
  }, [])

  const content = (
    <MotionConfig reducedMotion="user">
      <AuthProvider>
        <SocketProvider>
          <ScrollReset />
          {children}
        </SocketProvider>
      </AuthProvider>
    </MotionConfig>
  )

  if (reducedMotion) return content
  return (
    <ReactLenis
      root
      options={{ lerp: 0.1, wheelMultiplier: 1, allowNestedScroll: true }}
    >
      {content}
    </ReactLenis>
  )
}
