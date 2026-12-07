import Image from "next/image"
import { isOptimizableImage } from "@/lib/utils"
import { Corners } from "./Corners"
import { muted } from "./ui"
import { testimonialByline } from "@/_lib/Server/testimonials"
import type { Testimonial } from "@/_lib/Types/testimonial.types"

export function TestimonialCards({ testimonials }: { testimonials: Testimonial[] }) {
  if (testimonials.length === 0) return null

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit,minmax(260px,1fr))",
        gap: 24,
      }}
    >
      {testimonials.map((t) => (
        <figure key={t.id} className="frame" style={{ padding: 28, margin: 0 }}>
          <Corners />
          <div
            style={{ marginBottom: 10, letterSpacing: 2 }}
            aria-label={`${t.rating} out of 5 stars`}
          >
            {"★".repeat(t.rating)}
            <span style={{ color: muted(0.25) }}>{"★".repeat(5 - t.rating)}</span>
          </div>
          <blockquote
            className="condensed"
            style={{ fontSize: 19, lineHeight: 1.4, margin: "0 0 14px" }}
          >
            “{t.quote}”
          </blockquote>
          <figcaption
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              fontSize: 13,
              color: muted(0.6),
            }}
          >
            {t.profile_url && (
              <span
                style={{
                  position: "relative",
                  display: "block",
                  width: 36,
                  height: 36,
                  borderRadius: "50%",
                  overflow: "hidden",
                  flexShrink: 0,
                  background: "rgba(0,0,0,.06)",
                }}
              >
                <Image
                  src={t.profile_url}
                  alt=""
                  fill
                  sizes="36px"
                  style={{ objectFit: "cover" }}
                  unoptimized={!isOptimizableImage(t.profile_url)}
                />
              </span>
            )}
            <span>
              {!t.profile_url && "— "}
              {t.name}
              {testimonialByline(t) ? `, ${testimonialByline(t)}` : ""}
            </span>
          </figcaption>
        </figure>
      ))}
    </div>
  )
}
