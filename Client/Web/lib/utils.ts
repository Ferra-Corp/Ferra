export { cn } from "cn"

export function formatCurrency(amount: string | number, currency: string) {
  const value = typeof amount === "string" ? Number(amount) : amount

  try {
    return new Intl.NumberFormat(undefined, {
      style: "currency",
      currency,
    }).format(value)
  } catch {
    return `${amount} ${currency}`
  }
}

export function formatDate(value: string) {
  return new Date(value).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  })
}

export function formatDateTime(value: string) {
  return new Date(value).toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  })
}

// next.config.ts only lets Next resize images from Cloudinary (resizing
// arbitrary hosts costs the Web service memory and is open to abuse). Staff can
// still paste photo URLs from other hosts, and blob: previews come from local
// uploads; those are served as-is so next/image doesn't throw on them.
export function isOptimizableImage(src: string): boolean {
  // Local paths; "//host/..." is protocol-relative, i.e. remote.
  if (src.startsWith("/")) return !src.startsWith("//")

  try {
    const url = new URL(src)

    // Must match next.config.ts remotePatterns exactly (https only).
    return url.protocol == "https:" && url.hostname == "res.cloudinary.com"
  } catch {
    return false
  }
}
