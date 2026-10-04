export function StubSection({
  eyebrow,
  title,
}: {
  eyebrow: string
  title: string
}) {
  return (
    <div>
      <span className="eyebrow">{eyebrow}</span>
      <h1 className="text-2xl font-semibold text-[var(--fx-text)]">{title}</h1>
      <p className="mt-3 text-[15px] text-[rgba(var(--ink),.65)]">
        This section is coming soon.
      </p>
    </div>
  )
}
