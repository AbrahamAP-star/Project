import { Badge } from "@/components/ui/badge"
import { TRAIT_ORDER, traitLabel, type PunkTraits } from "@/lib/avataaars"

interface PunkAttributesProps {
  traits: PunkTraits
}

/** Renders the individual punk attributes as labelled badges. */
export function PunkAttributes({ traits }: PunkAttributesProps) {
  return (
    <dl className="grid grid-cols-2 gap-3">
      {TRAIT_ORDER.map((key) => (
        <div key={key} className="flex flex-col gap-1">
          <dt className="text-xs text-muted-foreground">{traitLabel(key)}</dt>
          <dd>
            <Badge variant="outline" className="max-w-full truncate">
              {traits[key]}
            </Badge>
          </dd>
        </div>
      ))}
    </dl>
  )
}
