/**
 * Helpers to decode the base64 JSON returned by tokenURI(tokenId).
 * The contract returns: "data:application/json;base64,<base64 of { name, description, image }>".
 */

export interface PunkMetadata {
  name: string
  description: string
  image: string
}

/**
 * Decode a tokenURI string into structured metadata.
 * Handles both the `data:application/json;base64,` prefix and raw base64/JSON.
 * Returns null (never throws) so callers can fail gracefully.
 */
export function decodeTokenURI(tokenURI: string): PunkMetadata | null {
  try {
    let jsonString: string

    if (tokenURI.startsWith("data:application/json;base64,")) {
      const base64 = tokenURI.replace("data:application/json;base64,", "")
      jsonString = atob(base64)
    } else if (tokenURI.startsWith("data:application/json,")) {
      jsonString = decodeURIComponent(tokenURI.replace("data:application/json,", ""))
    } else if (tokenURI.trim().startsWith("{")) {
      // Already plain JSON.
      jsonString = tokenURI
    } else {
      // Assume bare base64.
      jsonString = atob(tokenURI)
    }

    const parsed = JSON.parse(jsonString) as Partial<PunkMetadata>
    if (typeof parsed.image !== "string") return null

    return {
      name: parsed.name ?? "Project Punk",
      description: parsed.description ?? "",
      image: parsed.image,
    }
  } catch (error) {
    console.log("[v0] Failed to decode tokenURI:", (error as Error).message)
    return null
  }
}
