import { useAccount } from "wagmi"
import { NetworkGuard } from "@/components/guards/network-guard"
import { DemoPunk } from "@/components/punk/demo-punk"
import { OwnedPunksGrid } from "@/components/punk/owned-punks-grid"

export function GalleryPage() {
  const { isConnected } = useAccount()

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col gap-2">
        <h1 className="text-3xl font-semibold tracking-tight">Galería</h1>
        <p className="max-w-prose text-pretty leading-relaxed text-muted-foreground">
          {isConnected
            ? "Estos son los punks que posee tu wallet en la red actual."
            : "Conecta tu wallet para ver tu colección. Mientras tanto, así se ve un punk."}
        </p>
      </header>

      {/*
        NetworkGuard resolves the contract address for the active chain (or shows
        the appropriate network alert). WalletGuard logic lives here: no wallet =>
        static demo punk; connected => real owned punks.
      */}
      <NetworkGuard>
        {(contractAddress) =>
          !isConnected || !contractAddress ? (
            <DemoPunk />
          ) : (
            <OwnedPunksGrid contractAddress={contractAddress} />
          )
        }
      </NetworkGuard>
    </div>
  )
}
