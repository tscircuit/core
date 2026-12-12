import { getPairCacheProfile } from "./coupled-pair-cache"
import { routeAlternateSignalDogbones } from "./alternate-signal-dogbones"
import { routeCoupledPair, getDiscardedEscapeProfile } from "./coupled-pair-routing"
import type { RematchedSignalDogbones } from "./rematch-trapped-signal-dogbones"
import type { Point, SimpleRouteJson, Terminal, Trace } from "./types"
import { fixedCopper } from "./vector-scene"

type Pair = NonNullable<SimpleRouteJson["differentialPairs"]>[number]
type DogboneOptions = Parameters<typeof routeAlternateSignalDogbones>[1]

/** Search steps after which a coupled pair counts as unable to leave its
 * dogbones coupled. Hopeless sites exhaust thousands of handoff/escape
 * combinations; a coupleable one is found within a few thousand steps. */
const PAIR_PROBE_STEPS = 100_000

/** Search one coupled pair alone, against fixed copper only. */
function* canRouteCoupled(params: {
  input: SimpleRouteJson
  pair: Pair
}): Generator<void, boolean> {
  const { input, pair } = params
  const started = performance.now()
  const local = { ...input, connections: structuredClone(input.connections) }
  const search = routeCoupledPair(local, pair, fixedCopper(local), {
    copper: [],
    penalty: 0,
    variant: 0,
  })
  let step = search.next()
  let steps = 0
  try {
    while (!step.done && steps < PAIR_PROBE_STEPS) {
      yield
      steps++
      step = search.next()
    }
  } finally {
    if (!step.done) step = search.return(null)
  }
  console.log("PAIR_PROBE_PROFILE:"+JSON.stringify({pair:pair.connectionNames,steps,seconds:(performance.now()-started)/1000,success:step.value!==null&&step.value!==undefined,cache:getPairCacheProfile(),discarded:getDiscardedEscapeProfile()}))
  return step.value !== null && step.value !== undefined
}

/** The pending phase with the given dogbones placed as fixed copper. */
function getPairProbeInput(params: {
  input: SimpleRouteJson
  nativeTraces: Trace[]
  dogbones: RematchedSignalDogbones
}): SimpleRouteJson {
  const { input, nativeTraces, dogbones } = params
  return {
    ...input,
    connections: dogbones.connections,
    traces: [...nativeTraces, ...dogbones.escapes],
  }
}

/** Positions of a pair's terminals, to recognize a site assignment again. */
function getPairSiteKey(params: {
  connections: { name: string; pointsToConnect: Point[] }[]
  pair: Pair
}): string {
  const { connections, pair } = params
  return JSON.stringify(
    pair.connectionNames.map((connectionName) =>
      connections
        .find((connection) => connection.name === connectionName)
        ?.pointsToConnect.map(({ x, y }) => [x, y]),
    ),
  )
}

/** A site assignment that is good for every other signal can still place one
 * differential pair's dogbones where no coupled corridor leaves the package.
 * Reconsider only that pair: every other dogbone stays fixed, and each other
 * site-matcher quadrant is tried for the pair until it couples. */
export function* resiteUncoupledPairDogbones(params: {
  /** The phase as the board supplies it, before any dogbone is placed. */
  nativeInput: SimpleRouteJson
  /** The phase with its terminals moved to the placed dogbones. */
  laneInput: SimpleRouteJson
  escapes: Trace[]
  dogboneOptions: DogboneOptions
}): Generator<void, RematchedSignalDogbones> {
  const { nativeInput, laneInput, escapes, dogboneOptions } = params
  const nativeTraces = nativeInput.traces ?? []
  let dogbones: RematchedSignalDogbones = {
    connections: structuredClone(laneInput.connections),
    escapes: [...escapes],
  }
  const budgetedPairs = (laneInput.differentialPairs ?? []).filter(
    (pair) => pair.maxUncoupledLength !== undefined,
  )
  for (const pair of budgetedPairs) {
    const pairInput = getPairProbeInput({
      input: laneInput,
      nativeTraces,
      dogbones,
    })
    if (yield* canRouteCoupled({ input: pairInput, pair })) continue
    const pairConnections = nativeInput.connections.filter((connection) =>
      pair.connectionNames.includes(connection.name),
    )
    if (pairConnections.length !== pair.connectionNames.length) continue
    const otherEscapes = dogbones.escapes.filter(
      (trace) => !pair.connectionNames.includes(trace.connection_name!),
    )
    const triedSites = new Set([
      getPairSiteKey({ connections: dogbones.connections, pair }),
    ])
    const targetLayers = new Map(
      dogbones.connections
        .filter((connection) => pair.connectionNames.includes(connection.name))
        .map((connection) => [
          connection.name,
          connection.pointsToConnect[0].layer,
        ]),
    )
    for (let turn = 0; turn < 4; turn++) {
      let candidate: ReturnType<typeof routeAlternateSignalDogbones>
      try {
        candidate = routeAlternateSignalDogbones(
          {
            ...nativeInput,
            connections: pairConnections,
            differentialPairs: [pair],
            buses: [],
            traces: [...nativeTraces, ...otherEscapes],
          },
          { ...dogboneOptions, targetLayers },
          turn,
        )
      } catch (error) {
        if (
          !(error instanceof Error) ||
          error.message !== "No collision-free local dogbone assignment"
        )
          throw error
        // This quadrant has no collision-free site for the pair.
        yield
        continue
      }
      yield
      const siteKey = getPairSiteKey({
        connections: candidate.connections,
        pair,
      })
      if (triedSites.has(siteKey)) continue
      triedSites.add(siteKey)
      const resited: RematchedSignalDogbones = {
        connections: dogbones.connections.map((connection) => {
          const replacement = candidate.connections.find(
            (resitedConnection) => resitedConnection.name === connection.name,
          )
          if (!replacement) return connection
          return {
            ...connection,
            pointsToConnect: replacement.pointsToConnect as Terminal[],
          }
        }),
        escapes: [
          ...otherEscapes,
          ...candidate.traces.map((trace) => ({
            ...trace,
            source_trace_id:
              pairConnections.find(
                (connection) => connection.name === trace.connection_name,
              )?.source_trace_id ?? trace.connection_name,
          })),
        ] as Trace[],
      }
      const resitedInput = getPairProbeInput({
        input: laneInput,
        nativeTraces,
        dogbones: resited,
      })
      if (!(yield* canRouteCoupled({ input: resitedInput, pair }))) continue
      dogbones = resited
      break
    }
  }
  return dogbones
}


