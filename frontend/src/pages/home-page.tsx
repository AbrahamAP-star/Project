import { useMemo } from "react"
import { Link } from "react-router-dom"
import { RefreshCw, ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { PunkImage } from "@/components/punk/punk-image"
import { PunkAttributes } from "@/components/punk/punk-attributes"
import { avataaarsUrl, traitsFromSeed } from "@/lib/avataaars"
import { useUIStore } from "@/store/ui-store"

export function HomePage() {
  const homeSeed = useUIStore((s) => s.homeSeed)
  const regenerate = useUIStore((s) => s.regenerateHomeSeed)

  // Derive traits + image from the seed. Recomputed only when the seed changes.
  const traits = useMemo(() => traitsFromSeed(homeSeed), [homeSeed])
  const imageUrl = useMemo(() => avataaarsUrl(traits), [traits])

  return (
    <div className="flex flex-col gap-12">
      <section className="grid items-center gap-8 lg:grid-cols-2">
        <div className="flex flex-col gap-6">
          <h1 className="text-balance text-4xl font-semibold tracking-tight sm:text-5xl">
            Colecciona tu <span className="text-primary">Punk</span> generativo
          </h1>
          <p className="max-w-prose text-pretty text-lg leading-relaxed text-muted-foreground">
            Project Punks es una colección NFT ERC-721 en Ethereum. Cada punk se genera con una
            DNA pseudoaleatoria on-chain que define sus atributos únicos. Conecta tu wallet para
            ver tu colección o genera un punk de muestra aquí mismo.
          </p>
          <div className="flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link to="/gallery">
                Ver galería
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button variant="outline" size="lg" onClick={regenerate}>
              <RefreshCw className="h-4 w-4" />
              Generar otro
            </Button>
          </div>
        </div>

        <Card className="mx-auto w-full max-w-sm">
          <CardContent className="flex flex-col gap-4 p-6">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-muted-foreground">Punk de muestra</span>
              <span className="text-xs text-muted-foreground">client-side</span>
            </div>
            <PunkImage src={imageUrl} alt="Punk de muestra generado aleatoriamente" className="bg-secondary" />
            <PunkAttributes traits={traits} />
          </CardContent>
        </Card>
      </section>
    </div>
  )
}
