import type { ReactNode } from "react"

export function PageHeader({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow: string
  title: string
  description?: string
  action?: ReactNode
}) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
      <div className="min-w-0">
        <span className="eyebrow">{eyebrow}</span>
        <h1 className="text-2xl font-semibold text-[var(--fx-text)]">
          {title}
        </h1>
        {description && (
          <p className="mt-2 max-w-xl text-[14px] text-[rgba(var(--ink),.6)]">
            {description}
          </p>
        )}
      </div>
      {action}
    </div>
  )
}
