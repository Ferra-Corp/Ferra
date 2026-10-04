export type BadgeTone = "positive" | "neutral" | "negative"

const toneClass: Record<BadgeTone, string> = {
  positive: "tag",
  neutral: "tag-outline",
  negative: "tag-outline",
}

const negativeStyle = { color: "#ef4444", borderColor: "rgba(239,68,68,.35)" }

export function StatusBadge({
  label,
  tone,
}: {
  label: string
  tone: BadgeTone
}) {
  return (
    <span
      className={toneClass[tone]}
      style={tone === "negative" ? negativeStyle : undefined}
    >
      {label}
    </span>
  )
}
