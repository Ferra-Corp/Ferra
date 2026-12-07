import Image from "next/image"
import { Corners } from "./Corners"
import { StaticImport } from "next/dist/shared/lib/get-img-props"
import { isOptimizableImage } from "@/lib/utils"

type ImageSlotProps = {
  src?: string | StaticImport
  alt?: string
  placeholder: string
  ratio?: string
}

// Framed, blue-tinted image. Leave `src` empty to show a placeholder until real imagery is ready.
export function ImageSlot({
  src,
  alt = "",
  placeholder,
  ratio = "4/3",
}: ImageSlotProps) {
  return (
    <div className="media" style={{ aspectRatio: ratio }}>
      <Corners />
      {src ? (
        <Image
          src={src}
          alt={alt}
          fill
          sizes="(max-width: 760px) 100vw, 50vw"
          style={{ objectFit: "cover" }}
          unoptimized={typeof src == "string" && !isOptimizableImage(src)}
        />
      ) : (
        <div className="slot-empty">{placeholder}</div>
      )}
      <div className="media-tint" />
    </div>
  )
}
