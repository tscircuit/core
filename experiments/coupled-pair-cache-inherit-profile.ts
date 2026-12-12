import type { Copper } from "./vector-scene"
import type { SimpleRouteJson, Trace } from "./types"

export interface CoupledPairAlternative {
  traces: Trace[] | null
  score: number
  /** Stops this handoff search; the chosen minimum-score route may still need tuning. */
  hasMatchedAlternative: boolean
  countsAttempt: boolean
}

const requestCaches = new WeakMap<
  SimpleRouteJson["obstacles"],
  { scene: string; alternatives: Map<string, CoupledPairAlternative> }
>()

const inheritedOwners = new WeakMap<SimpleRouteJson, SimpleRouteJson["obstacles"]>()

export function inheritCoupledPairCache({
  input,
  clonedInput,
}: {
  input: SimpleRouteJson
  clonedInput: SimpleRouteJson
}): void {
  inheritedOwners.set(clonedInput, inheritedOwners.get(input) ?? input.obstacles)
}

const profile = { calls: 0, resets: 0, hits: 0, misses: 0, writes: 0 }
export const getPairCacheProfile = () => ({ ...profile })
/** Transient computed alternatives, never saved board geometry. Include all
 * effective scene data so a changed terminal, layer, rule or copper invalidates
 * previous work. Empty-soft-copper retries revisit many identical handoffs. */
export function coupledPairCache(input: SimpleRouteJson, fixed: Copper[]) {
  profile.calls++
  const scene = JSON.stringify([input, fixed])
  const owner = inheritedOwners.get(input) ?? input.obstacles
  let cache = requestCaches.get(owner)
  if (!cache || cache.scene !== scene) {
    profile.resets++
    cache = { scene, alternatives: new Map() }
    requestCaches.set(owner, cache)
  }
  return {
    get(key: string) {
      const alternative = cache.alternatives.get(key)
      if (alternative) profile.hits++
      else profile.misses++
      return alternative ? structuredClone(alternative) : undefined
    },
    set(key: string, alternative: CoupledPairAlternative) {
      profile.writes++
      if (cache.alternatives.size >= 512)
        cache.alternatives.delete(cache.alternatives.keys().next().value!)
      cache.alternatives.set(key, structuredClone(alternative))
    },
  }
}

