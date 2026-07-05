import { create } from "zustand"
import { randomSeed } from "@/lib/avataaars"

interface UIState {
  /** Seed for the client-side sample punk shown on Home. */
  homeSeed: number
  regenerateHomeSeed: () => void
  /** Currently expanded punk card (tokenId) in the gallery, or null. */
  selectedTokenId: string | null
  setSelectedTokenId: (id: string | null) => void
  toggleSelectedTokenId: (id: string) => void
}

export const useUIStore = create<UIState>((set) => ({
  // Fresh random punk on every page load (store is recreated per load).
  homeSeed: randomSeed(),
  regenerateHomeSeed: () => set({ homeSeed: randomSeed() }),
  selectedTokenId: null,
  setSelectedTokenId: (id) => set({ selectedTokenId: id }),
  toggleSelectedTokenId: (id) =>
    set((state) => ({
      selectedTokenId: state.selectedTokenId === id ? null : id,
    })),
}))
