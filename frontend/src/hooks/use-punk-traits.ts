import { useMemo } from "react"
import { useReadContracts } from "wagmi"
import { ProjectPunksAbi } from "@/lib/contracts/ProjectPunks"
import { TRAIT_ORDER, type PunkTraitKey, type PunkTraits } from "@/lib/avataaars"

// Map each trait to its on-chain getter that takes the punk DNA.
const TRAIT_GETTERS: Record<PunkTraitKey, string> = {
  accessoriesType: "getAccessoriesType",
  clotheColor: "getClotheColor",
  clotheType: "getClotheType",
  eyeType: "getEyeType",
  eyebrowType: "getEyeBrowType",
  facialHairColor: "getFacialHairColor",
  graphicType: "getGraphicType",
  mouthType: "getMouthType",
  skinColor: "getSkinColor",
  topType: "getTopType",
}

/**
 * Reads the individual attributes for a punk from its DNA using the get*Type
 * contract getters. Only runs when a dna + contract address are provided.
 */
export function usePunkTraits(
  contractAddress: `0x${string}` | null,
  dna: bigint | null,
): { traits: PunkTraits | null; isLoading: boolean; isError: boolean } {
  const enabled = Boolean(contractAddress && dna !== null)

  const contracts = useMemo(() => {
    if (!contractAddress || dna === null) return []
    return TRAIT_ORDER.map((key) => ({
      address: contractAddress,
      abi: ProjectPunksAbi,
      functionName: TRAIT_GETTERS[key],
      args: [dna] as const,
    }))
  }, [contractAddress, dna])

  const { data, isLoading, isError } = useReadContracts({
    contracts,
    query: { enabled },
  })

  const traits = useMemo<PunkTraits | null>(() => {
    if (!data || data.length !== TRAIT_ORDER.length) return null
    const result = {} as PunkTraits
    for (let i = 0; i < TRAIT_ORDER.length; i++) {
      const call = data[i] as { status: string; result?: unknown }
      if (call.status !== "success" || typeof call.result !== "string") return null
      result[TRAIT_ORDER[i]] = call.result
    }
    return result
  }, [data])

  return { traits, isLoading, isError }
}
