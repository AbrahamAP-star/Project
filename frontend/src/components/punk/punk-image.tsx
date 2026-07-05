import { useState } from "react"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"

interface PunkImageProps {
  src: string
  alt: string
  className?: string
}

/** Punk avatar image with a skeleton placeholder while loading. */
export function PunkImage({ src, alt, className }: PunkImageProps) {
  const [loaded, setLoaded] = useState(false)

  return (
    <div className={cn("relative aspect-square w-full overflow-hidden rounded-xl bg-secondary", className)}>
      {!loaded ? <Skeleton className="absolute inset-0 rounded-xl" /> : null}
      <img
        src={src || "/placeholder.svg"}
        alt={alt}
        loading="lazy"
        onLoad={() => setLoaded(true)}
        className={cn(
          "h-full w-full object-contain transition-opacity duration-300",
          loaded ? "opacity-100" : "opacity-0",
        )}
      />
    </div>
  )
}
