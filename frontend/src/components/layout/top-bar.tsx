import { Link, useLocation } from "react-router-dom"
import { ConnectButton } from "@rainbow-me/rainbowkit"
import { useAccount, useBalance, useChainId } from "wagmi"
import { Sparkles } from "lucide-react"
import { cn, shortenAddress } from "@/lib/utils"
import { getNetworkConfig } from "@/config/networks"

function NavLink({ to, label }: { to: string; label: string }) {
  const { pathname } = useLocation()
  const active = pathname === to
  return (
    <Link
      to={to}
      className={cn(
        "rounded-lg px-3 py-2 text-sm font-medium transition-colors",
        active ? "bg-secondary text-foreground" : "text-muted-foreground hover:text-foreground",
      )}
    >
      {label}
    </Link>
  )
}

/** Compact wallet summary shown when connected: address, balance, network. */
function WalletSummary() {
  const { address, isConnected } = useAccount()
  const chainId = useChainId()
  const { data: balance } = useBalance({ address })
  const network = getNetworkConfig(chainId)

  if (!isConnected || !address) return null

  return (
    <div className="hidden items-center gap-3 rounded-xl border border-border bg-card px-3 py-1.5 text-xs sm:flex">
      <span className="font-mono text-foreground">{shortenAddress(address)}</span>
      {balance ? (
        <span className="text-muted-foreground">
          {Number(balance.formatted).toFixed(4)} {balance.symbol}
        </span>
      ) : null}
      <span className="rounded-md bg-primary/15 px-2 py-0.5 font-medium text-punk-soft">
        {network?.name ?? `Chain ${chainId}`}
      </span>
    </div>
  )
}

export function TopBar() {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-6">
          <Link to="/" className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <Sparkles className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="text-lg font-semibold tracking-tight">Project Punks</span>
          </Link>
          <nav className="flex items-center gap-1" aria-label="Principal">
            <NavLink to="/" label="Home" />
            <NavLink to="/gallery" label="Gallery" />
          </nav>
        </div>

        <div className="flex items-center gap-3">
          <WalletSummary />
          <ConnectButton
            accountStatus="avatar"
            chainStatus="icon"
            showBalance={false}
          />
        </div>
      </div>
    </header>
  )
}
