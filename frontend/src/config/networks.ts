import { mainnet, sepolia } from "wagmi/chains"
import type { Chain } from "viem"
import { PROJECT_PUNKS_ADDRESS } from "@/lib/contracts/ProjectPunks"

/**
 * Single source of truth for which networks the app supports and where the
 * Project Punks contract is deployed. Adding a new network is just a matter of
 * adding one entry here (and wiring the chain into wagmi config).
 *
 * - contractAddress `null` => the network is supported by the UI but the
 *   contract is NOT deployed there yet.
 */
export interface NetworkConfig {
  chainId: number
  name: string
  chain: Chain
  contractAddress: `0x${string}` | null
}

export const SUPPORTED_NETWORKS: NetworkConfig[] = [
  {
    chainId: sepolia.id,
    name: "Sepolia",
    chain: sepolia,
    contractAddress: PROJECT_PUNKS_ADDRESS,
  },
  {
    chainId: mainnet.id,
    name: "Mainnet",
    chain: mainnet,
    // Not deployed on mainnet yet.
    contractAddress: null,
  },
]

/** Human readable list, e.g. "Sepolia, Mainnet". */
export const SUPPORTED_NETWORK_NAMES = SUPPORTED_NETWORKS.map((n) => n.name).join(", ")

/** Find the config entry for a given chainId (undefined => unsupported). */
export function getNetworkConfig(chainId: number | undefined): NetworkConfig | undefined {
  if (chainId === undefined) return undefined
  return SUPPORTED_NETWORKS.find((n) => n.chainId === chainId)
}
