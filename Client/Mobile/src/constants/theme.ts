// Ported 1:1 from Client/Web/app/globals.css — the Ferra design tokens.
// Keep in sync with that file; it's the source of truth.

export const radius = {
  field: 4, // rounded-[4px] — auth inputs/OTP boxes, per components/auth/AuthCard.tsx
  sm: 6, // --radius-sm: calc(0.625rem * 0.6)
  md: 8, // --radius-md: calc(0.625rem * 0.8)
  lg: 10, // --radius-lg: 0.625rem
  xl: 14, // --radius-xl: calc(0.625rem * 1.4)
  xxl: 18, // --radius-2xl: calc(0.625rem * 1.8)
}

export const fonts = {
  sans: "Barlow_400Regular",
  sansMedium: "Barlow_500Medium",
  sansSemiBold: "Barlow_600SemiBold",
  sansBold: "Barlow_700Bold",
  condensed: "BarlowCondensed_500Medium",
  condensedSemiBold: "BarlowCondensed_600SemiBold",
  condensedBold: "BarlowCondensed_700Bold",
}

export type FerraColors = {
  ink: [number, number, number]
  fxBg: string
  fxNav: string
  fxText: string
  fxAccentInk: string
  fxDeep: string
  fxDeeper: string
  fxTint: string
  fxPill: string
  fxAccent: string
  fxAccentHover: string
  fxAccentActive: string
  destructive: string
  destructiveTint: string
}

function inkRgba([r, g, b]: [number, number, number], alpha: number) {
  return `rgba(${r}, ${g}, ${b}, ${alpha})`
}

export const lightColors: FerraColors = {
  ink: [29, 31, 32],
  fxBg: "#f2f2f3",
  fxNav: "#e9e9ea",
  fxText: "#1d1f20",
  fxAccentInk: "#416180",
  fxDeep: "#2c455d",
  fxDeeper: "#1d2d3d",
  fxTint: "#eef6ff",
  fxPill: "#ffffff",
  fxAccent: "#5980a6",
  fxAccentHover: "#597ea3",
  fxAccentActive: "#416180",
  destructive: "#dc2626",
  destructiveTint: "rgba(220, 38, 38, 0.08)",
}

export const darkColors: FerraColors = {
  ink: [232, 234, 237],
  fxBg: "#111315",
  fxNav: "#1c1f23",
  fxText: "#e8eaed",
  fxAccentInk: "#8db2d8",
  fxDeep: "#b4cde6",
  fxDeeper: "#d3e3f3",
  fxTint: "#19242f",
  fxPill: "#2a2f35",
  fxAccent: "#5980a6",
  fxAccentHover: "#597ea3",
  fxAccentActive: "#416180",
  destructive: "#f87171",
  destructiveTint: "rgba(248, 113, 113, 0.12)",
}

export function withInkOpacity(colors: FerraColors, alpha: number) {
  return inkRgba(colors.ink, alpha)
}

// Border / muted-text tokens used throughout the web (rgba(var(--ink), X)).
export function borderColor(colors: FerraColors) {
  return withInkOpacity(colors, 0.14)
}

export function mutedTextColor(colors: FerraColors) {
  return withInkOpacity(colors, 0.6)
}
