import type { ReactNode } from "react"
import { useAccount, useChainId } from "wagmi"
import { AlertTriangle } from "lucide-react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { getNetworkConfig, SUPPORTED_NETWORK_NAMES } from "@/config/networks"

interface NetworkGuardProps {
  children: (contractAddress: `0x${string}` | null) => ReactNode
}

/**
 * Guards content based on the connected network:
 * - Not connected: render children with null address (downstream WalletGuard
 *   decides what to show).
 * - Connected to an UNSUPPORTED network: show a "change network" alert.
 * - Connected to a supported network WITHOUT a deployed contract: show a
 *   "not deployed here" alert.
 * - Otherwise: render children with the valid contract address.
 */
export function NetworkGuard({ children }: NetworkGuardProps) {
  const { isConnected } = useAccount()
  const chainId = useChainId()
  const network = getNetworkConfig(chainId)

  // Not connected yet: let WalletGuard handle the read-only demo.
  if (!isConnected) {
    return <>{children(null)}</>
  }

  // Connected but network is not in the supported list.
  if (!network) {
    return (
      <Alert variant="destructive">
        <AlertTriangle aria-hidden="true" />
        <AlertTitle>Red no soportada</AlertTitle>
        <AlertDescription>
          Por favor cambie a una red soportada - redes soportadas: {SUPPORTED_NETWORK_NAMES}
        </AlertDescription>
      </Alert>
    )
  }

  // Supported network, but the contract isn't deployed there.
  if (!network.contractAddress) {
    return (
      <Alert variant="warning">
        <AlertTriangle aria-hidden="true" />
        <AlertTitle>Contrato no disponible en {network.name}</AlertTitle>
        <AlertDescription>
          Project Punks aún no está desplegado en esta red. Cambia a Sepolia para probar la demo.
        </AlertDescription>
      </Alert>
    )
  }

  return <>{children(network.contractAddress)}</>
}
