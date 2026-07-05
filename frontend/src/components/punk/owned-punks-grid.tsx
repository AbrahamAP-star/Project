import { Info, AlertTriangle } from "lucide-react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Card } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { PunkCard } from "@/components/punk/punk-card"
import { useOwnedPunks } from "@/hooks/use-owned-punks"

interface OwnedPunksGridProps {
  contractAddress: `0x${string}`
}

function GridSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 6 }).map((_, i) => (
        <Card key={i} className="p-4">
          <Skeleton className="aspect-square w-full" />
          <Skeleton className="mt-4 h-5 w-2/3" />
        </Card>
      ))}
    </div>
  )
}

/** Lists the punks owned by the connected wallet on the active network. */
export function OwnedPunksGrid({ contractAddress }: OwnedPunksGridProps) {
  const { punks, isLoading, isError } = useOwnedPunks(contractAddress)

  if (isLoading) return <GridSkeleton />

  if (isError) {
    return (
      <Alert variant="destructive">
        <AlertTriangle aria-hidden="true" />
        <AlertTitle>Error de lectura</AlertTitle>
        <AlertDescription>
          Ocurrió un error al leer tus punks del contrato. Intenta de nuevo en unos segundos.
        </AlertDescription>
      </Alert>
    )
  }

  // Connected but no punks (or new account being re-queried).
  if (punks.length === 0) {
    return (
      <Alert variant="warning">
        <Info aria-hidden="true" />
        <AlertTitle>Sin punks</AlertTitle>
        <AlertDescription>Por favor introduzca su wallet</AlertDescription>
      </Alert>
    )
  }

  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {punks.map((punk) => (
        <PunkCard key={punk.tokenId} punk={punk} contractAddress={contractAddress} />
      ))}
    </div>
  )
}
