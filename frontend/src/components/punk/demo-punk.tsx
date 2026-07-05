import { useMemo } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { PunkImage } from "@/components/punk/punk-image"
import { PunkAttributes } from "@/components/punk/punk-attributes"
import { avataaarsUrl, traitsFromSeed } from "@/lib/avataaars"

// Fixed seed so the read-only demo punk is stable (not regenerated).
const DEMO_SEED = 424242

/**
 * Read-only sample punk shown in the Gallery when no wallet is connected.
 * Purely illustrative: no actions, no contract reads.
 */
export function DemoPunk() {
  const traits = useMemo(() => traitsFromSeed(DEMO_SEED), [])
  const imageUrl = useMemo(() => avataaarsUrl(traits), [traits])

  return (
    <Card className="mx-auto w-full max-w-md">
      <CardContent className="flex flex-col gap-4 p-6">
        <div className="flex items-center justify-between">
          <span className="font-semibold">Punk de prueba</span>
          <Badge variant="secondary">Solo lectura</Badge>
        </div>
        <PunkImage src={imageUrl} alt="Punk de prueba de ejemplo" />
        <div className="flex flex-col gap-3">
          <span className="text-sm text-muted-foreground">Atributos de ejemplo</span>
          <PunkAttributes traits={traits} />
        </div>
      </CardContent>
    </Card>
  )
}
