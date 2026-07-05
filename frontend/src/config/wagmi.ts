import { getDefaultConfig } from "@rainbow-me/rainbowkit"
import { mainnet, sepolia } from "wagmi/chains"

/**
 * wagmi + RainbowKit config. The chains here should mirror
 * SUPPORTED_NETWORKS in config/networks.ts.
 *
 * A WalletConnect projectId is recommended; a placeholder is used so the app
 * still runs in the preview without one configured.
 */
export const wagmiConfig = getDefaultConfig({
  appName: "Project Punks",
  projectId: import.meta.env.VITE_WALLETCONNECT_PROJECT_ID || "PROJECT_PUNKS_DEMO",
  chains: [sepolia, mainnet],
  ssr: false,
})
