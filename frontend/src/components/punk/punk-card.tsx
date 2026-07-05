import { ChevronDown } from "lucide-react"
import { Card } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { PunkImage } from "@/components/punk/punk-image"
import { PunkAttributes } from "@/components/punk/punk-attributes"
import { usePunkTraits } from "@/hooks/use-punk-traits"
import { useUIStore } from "@/store/ui-store"
import { cn } from "@/lib/utils"
import type { OwnedPunk } from "@/hooks/use-owned-punks"

interface PunkCardProps {
  punk: OwnedPunk
  contractAddress: `0x${string}`
}

/**
 * A single owned punk. Clicking the card expands a subsection with its
 * individual attributes (read on-chain from the DNA via get*Type getters).
 *
 * Hover effect lifts the whole card (transform on the container, so inner
 * content is not distorted) and shows a stronger shadow.
 */
export function PunkCard({ punk, contractAddress }: PunkCardProps) {
  const selectedTokenId = useUIStore((s) => s.selectedTokenId)
  const toggle = useUIStore((s) => s.toggleSelectedTokenId)
  const expanded = selectedTokenId === punk.tokenId

  // Only fetch traits when the card is expanded (lazy on-chain read).
  const { traits, isLoading } = usePunkTraits(contractAddress, expanded ? punk.dna : null)

  const name = punk.metadata?.name ?? `Punk #${punk.tokenId}`
  const image = punk.metadata?.image ?? "/placeholder.svg"

  return (
    <Card
      className={cn(
        "cursor-pointer transition-[transform,box-shadow] duration-200 ease-out",
        "hover:-translate-y-1 hover:shadow-xl",
        expanded && "ring-1 ring-primary/40",
      )}
    >
      <button
        type="button"
        onClick={() => toggle(punk.tokenId)}
        aria-expanded={expanded}
        className="flex w-full flex-col gap-4 p-4 text-left focus-visible:outline-none"
      >
        <PunkImage src={image} alt={name} />
        <div className="flex items-center justify-between">
          <div className="flex flex-col">
            <span className="font-semibold">{name}</span>
            <span className="text-xs text-muted-foreground">Token #{punk.tokenId}</span>
          </div>
          <ChevronDown
            className={cn("h-5 w-5 text-muted-foreground transition-transform", expanded && "rotate-180")}
            aria-hidden="true"
          />
        </div>
      </button>

      {expanded ? (
        <div className="border-t border-border p-4">
          {isLoading ? (
            <div className="grid grid-cols-2 gap-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <Skeleton key={i} className="h-10 w-full" />
              ))}
            </div>
          ) : traits ? (
            <PunkAttributes traits={traits} />
          ) : (
            <p className="text-sm text-muted-foreground">
              No se pudieron cargar los atributos de este punk.
            </p>
          )}
        </div>
      ) : null}
    </Card>
  )
}
