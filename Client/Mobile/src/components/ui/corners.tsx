import { View } from "react-native"
import { useFerraTheme } from "@/hooks/use-theme"

type MarkProps = {
  d: number
  barThickness: number
  tick: string
  top?: number
  bottom?: number
  left?: number
  right?: number
}

function Mark({ d, barThickness, tick, top, bottom, left, right }: MarkProps) {
  return (
    <View
      pointerEvents="none"
      style={{ position: "absolute", width: d, height: d, top, bottom, left, right }}
    >
      <View
        style={{
          position: "absolute",
          top: (d - barThickness) / 2,
          left: 0,
          width: d,
          height: barThickness,
          backgroundColor: tick,
        }}
      />
      <View
        style={{
          position: "absolute",
          left: (d - barThickness) / 2,
          top: 0,
          height: d,
          width: barThickness,
          backgroundColor: tick,
        }}
      />
    </View>
  )
}

// Crosshair marks on each corner of the parent — ported from Client/Web's
// <Corners />. Parent must allow overflow (no overflow: "hidden").
export function Corners({ size = "lg" }: { size?: "lg" | "sm" }) {
  const { colors } = useFerraTheme()
  const d = size === "sm" ? 11 : 15
  const offset = size === "sm" ? -6 : -8
  const tick = `rgba(${colors.ink.join(", ")}, 0.55)`
  const barThickness = Math.round(d * 0.14)
  const markProps = { d, barThickness, tick }

  return (
    <View pointerEvents="none" style={{ position: "absolute", inset: 0 }}>
      <Mark {...markProps} top={offset} left={offset} />
      <Mark {...markProps} top={offset} right={offset} />
      <Mark {...markProps} bottom={offset} left={offset} />
      <Mark {...markProps} bottom={offset} right={offset} />
    </View>
  )
}
