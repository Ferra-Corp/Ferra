import { useWindowDimensions } from "react-native"
import Svg, { Defs, Line, Pattern, RadialGradient, Rect, Stop } from "react-native-svg"
import { useFerraTheme } from "@/hooks/use-theme"

type Glow = { id: string; cxPct: number; cyPct: number; color: string; opacity: number }

// Ported from the four corner radial-gradient glows + 40px grid in
// Client/Web/app/globals.css's `body` background — opacities roughly halved
// since this sits behind a much smaller, denser screen than a desktop page.
const GLOWS: Glow[] = [
  { id: "glow-tl", cxPct: 0.04, cyPct: 0.06, color: "#f5a623", opacity: 0.16 },
  { id: "glow-tr", cxPct: 0.98, cyPct: 0.04, color: "#e42a2e", opacity: 0.14 },
  { id: "glow-bl", cxPct: 0.06, cyPct: 0.96, color: "#2ba8c6", opacity: 0.16 },
  { id: "glow-br", cxPct: 0.98, cyPct: 0.94, color: "#1c7e9b", opacity: 0.14 },
]

const GRID_SIZE = 32 // web uses 40px; a touch tighter reads better at mobile density

export function ScreenBackground() {
  const { colors } = useFerraTheme()
  const { width, height } = useWindowDimensions()
  const radius = Math.max(width, height) * 0.55
  const gridColor = `rgba(${colors.ink.join(", ")}, 0.035)`

  return (
    <Svg
      width={width}
      height={height}
      style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0 }}
      pointerEvents="none"
    >
      <Defs>
        {GLOWS.map((glow) => (
          <RadialGradient
            key={glow.id}
            id={glow.id}
            gradientUnits="userSpaceOnUse"
            cx={width * glow.cxPct}
            cy={height * glow.cyPct}
            r={radius}
          >
            <Stop offset="0" stopColor={glow.color} stopOpacity={glow.opacity} />
            <Stop offset="1" stopColor={glow.color} stopOpacity={0} />
          </RadialGradient>
        ))}
        <Pattern
          id="grid"
          width={GRID_SIZE}
          height={GRID_SIZE}
          patternUnits="userSpaceOnUse"
        >
          <Line x1={0} y1={0} x2={GRID_SIZE} y2={0} stroke={gridColor} strokeWidth={1} />
          <Line x1={0} y1={0} x2={0} y2={GRID_SIZE} stroke={gridColor} strokeWidth={1} />
        </Pattern>
      </Defs>

      <Rect width={width} height={height} fill={colors.fxBg} />
      <Rect width={width} height={height} fill="url(#grid)" />
      {GLOWS.map((glow) => (
        <Rect key={glow.id} width={width} height={height} fill={`url(#${glow.id})`} />
      ))}
    </Svg>
  )
}
