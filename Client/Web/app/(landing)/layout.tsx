import type { Metadata } from "next"
import { Barlow, Barlow_Condensed } from "next/font/google"
import "../globals.css"
import { Nav } from "@/components/Nav"
import { Footer } from "@/components/Footer"

const barlow = Barlow({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
})
const condensed = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-condensed",
  display: "swap",
})

export const metadata: Metadata = {
  title: {
    default: "Ferra — Modern software for serious operations",
    template: "%s — Ferra",
  },
  description:
    "Ferra designs and builds the software behind serious operations — public sites, internal portals, and the billing and access systems that keep them honest.",
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <>
      <Nav />
      <main>{children}</main>
      <Footer />
    </>
  )
}
