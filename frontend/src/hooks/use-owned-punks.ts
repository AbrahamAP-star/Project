import { useMemo } from "react"
import { useAccount, useReadContract, useReadContracts } from "wagmi"
import { ProjectPunksAbi } from "@/lib/contracts/ProjectPunks"
import { decodeTokenURI, type PunkMetadata } from "@/lib/token-uri"

export interface OwnedPunk {
  tokenId: string
  dna: bigint | null
  metadata: PunkMetadata | null
}

interface UseOwnedPunksResult {
  punks: OwnedPunk[]
  balance: number
  isLoading: boolean
  isError: boolean
}

/**
 * Reads the punks owned by the connected wallet:
 * 1. balanceOf(address) -> how many punks.
 * 2. tokenOfOwnerByIndex(address, i) for each index -> tokenIds.
 * 3. tokenURI(tokenId) + _tokenDNA(tokenId) batched -> metadata + dna.
 *
 * All reads are scoped to the contract address for the active chain, passed in
 * by the caller so the hook stays network-agnostic.
 */
export function useOwnedPunks(contractAddress: `0x${string}` | null): UseOwnedPunksResult {
  const { address, isConnected } = useAccount()

  const enabled = Boolean(isConnected && address && contractAddress)
  const baseContract = contractAddress
    ? { address: contractAddress, abi: ProjectPunksAbi }
    : undefined

  // 1. How many punks does the user own?
  const {
    data: balanceData,
    isLoading: balanceLoading,
    isError: balanceError,
  } = useReadContract({
    ...(baseContract as NonNullable<typeof baseContract>),
    functionName: "balanceOf",
    args: address ? [address] : undefined,
    query: { enabled },
  })

  const balance = balanceData ? Number(balanceData) : 0

  // 2. Resolve each owned index -> tokenId.
  const indexCalls = useMemo(() => {
    if (!enabled || !address || !contractAddress || balance === 0) return []
    return Array.from({ length: balance }, (_, i) => ({
      address: contractAddress,
      abi: ProjectPunksAbi,
      functionName: "tokenOfOwnerByIndex" as const,
      args: [address, BigInt(i)] as const,
    }))
  }, [enabled, address, contractAddress, balance])

  const {
    data: tokenIdResults,
    isLoading: tokenIdsLoading,
    isError: tokenIdsError,
  } = useReadContracts({
    contracts: indexCalls,
    query: { enabled: indexCalls.length > 0 },
  })

  const tokenIds = useMemo<bigint[]>(() => {
    if (!tokenIdResults) return []
    return tokenIdResults
      .filter((r) => r.status === "success" && r.result !== undefined)
      .map((r) => r.result as bigint)
  }, [tokenIdResults])

  // 3. For each tokenId batch tokenURI + _tokenDNA.
  const metadataCalls = useMemo(() => {
    if (!contractAddress || tokenIds.length === 0) return []
    return tokenIds.flatMap((tokenId) => [
      { address: contractAddress, abi: ProjectPunksAbi, functionName: "tokenURI" as const, args: [tokenId] as const },
      { address: contractAddress, abi: ProjectPunksAbi, functionName: "_tokenDNA" as const, args: [tokenId] as const },
    ])
  }, [contractAddress, tokenIds])

  const {
    data: metadataResults,
    isLoading: metadataLoading,
    isError: metadataError,
  } = useReadContracts({
    contracts: metadataCalls,
    query: { enabled: metadataCalls.length > 0 },
  })

  const punks = useMemo<OwnedPunk[]>(() => {
    if (tokenIds.length === 0) return []
    return tokenIds.map((tokenId, i) => {
      const uriResult = metadataResults?.[i * 2]
      const dnaResult = metadataResults?.[i * 2 + 1]

      const metadata =
        uriResult?.status === "success" && typeof uriResult.result === "string"
          ? decodeTokenURI(uriResult.result)
          : null

      const dna =
        dnaResult?.status === "success" && dnaResult.result !== undefined
          ? (dnaResult.result as bigint)
          : null

      return { tokenId: tokenId.toString(), dna, metadata }
    })
  }, [tokenIds, metadataResults])

  return {
    punks,
    balance,
    isLoading: balanceLoading || tokenIdsLoading || metadataLoading,
    isError: balanceError || tokenIdsError || metadataError,
  }
}
