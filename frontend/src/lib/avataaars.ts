/**
 * Client-side avataaars generator. Mirrors the on-chain imageByDNA(dna) logic
 * but runs 100% locally from a numeric seed - no contract, no wallet.
 * Used for the "sample punk" on Home and the read-only demo punk in Gallery.
 */

const OPTIONS = {
  accessoriesType: ["Blank", "Kurt", "Prescription01", "Prescription02", "Round", "Sunglasses", "Wayfarers"],
  clotheColor: ["Black", "Blue01", "Blue02", "Gray01", "Heather", "PastelBlue", "PastelGreen", "PastelOrange", "PastelRed", "Pink", "Red", "White"],
  clotheType: ["BlazerShirt", "BlazerSweater", "CollarSweater", "GraphicShirt", "Hoodie", "Overall", "ShirtCrewNeck", "ShirtScoopNeck", "ShirtVNeck"],
  eyeType: ["Close", "Cry", "Default", "Dizzy", "EyeRoll", "Happy", "Hearts", "Side", "Squint", "Surprised", "Wink", "WinkWacky"],
  eyebrowType: ["Angry", "AngryNatural", "Default", "DefaultNatural", "FlatNatural", "RaisedExcited", "SadConcerned", "UnibrowNatural", "UpDown"],
  facialHairColor: ["Auburn", "Black", "Blonde", "BlondeGolden", "Brown", "BrownDark", "Platinum", "Red"],
  graphicType: ["Bat", "Cumbia", "Deer", "Diamond", "Hola", "Pizza", "Resist", "Selena", "Bear", "SkullOutline", "Skull"],
  mouthType: ["Concerned", "Default", "Disbelief", "Eating", "Grimace", "Sad", "ScreamOpen", "Serious", "Smile", "Tongue", "Twinkle"],
  skinColor: ["Tanned", "Yellow", "Pale", "Light", "Brown", "DarkBrown", "Black"],
  topType: ["NoHair", "Hat", "Hijab", "Turban", "WinterHat1", "LongHairBun", "LongHairCurly", "ShortHairShortFlat", "ShortHairShortWaved", "ShortHairSides"],
} as const

export type PunkTraitKey = keyof typeof OPTIONS
export type PunkTraits = Record<PunkTraitKey, string>

const TRAIT_LABELS: Record<PunkTraitKey, string> = {
  accessoriesType: "Accesorio",
  clotheColor: "Color de ropa",
  clotheType: "Tipo de ropa",
  eyeType: "Ojos",
  eyebrowType: "Cejas",
  facialHairColor: "Color de barba",
  graphicType: "Gráfico",
  mouthType: "Boca",
  skinColor: "Piel",
  topType: "Cabello",
}

export const TRAIT_ORDER = Object.keys(OPTIONS) as PunkTraitKey[]

export function traitLabel(key: PunkTraitKey): string {
  return TRAIT_LABELS[key]
}

/** Simple deterministic PRNG so a given seed always yields the same punk. */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Build a full trait set from a numeric seed. */
export function traitsFromSeed(seed: number): PunkTraits {
  const rand = mulberry32(seed)
  const traits = {} as PunkTraits
  for (const key of TRAIT_ORDER) {
    const opts = OPTIONS[key]
    traits[key] = opts[Math.floor(rand() * opts.length)]
  }
  return traits
}

/** Compose the avataaars.io image URL from a trait set. */
export function avataaarsUrl(traits: PunkTraits): string {
  const params = new URLSearchParams({
    avatarStyle: "Circle",
    accessoriesType: traits.accessoriesType,
    clotheColor: traits.clotheColor,
    clotheType: traits.clotheType,
    eyeType: traits.eyeType,
    eyebrowType: traits.eyebrowType,
    facialHairColor: traits.facialHairColor,
    graphicType: traits.graphicType,
    mouthType: traits.mouthType,
    skinColor: traits.skinColor,
    topType: traits.topType,
  })
  return `https://avataaars.io/?${params.toString()}`
}

/** Convenience: random seed for a brand new sample punk. */
export function randomSeed(): number {
  return Math.floor(Math.random() * 1_000_000_000)
}
