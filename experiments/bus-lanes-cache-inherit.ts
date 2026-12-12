import { inheritCoupledPairCache } from "./coupled-pair-cache"
import { highDemandPairedLanes } from "./tuning-bank-demands"
import { boardOutlineError } from "./board-outline"
import { routePairedNetwork } from "./route-paired-network"
import { roundCoupledReturnBends } from "./round-coupled-return-bends"
import {
  independentBusGroups,
  routeIndependentBuses,
} from "./route-independent-buses"
import { exteriorPairSpacingReports } from "./exterior-pair-spacing"
import { sharedPairSpacingReports } from "./shared-pair-spacing"
import { alignCoupledSectionBoundaries } from "./align-coupled-section-boundaries"
import { backwardFacingPackageTerminals } from "./backward-facing-package-terminals"
import { refinePairApproaches } from "./refine-pair-approaches"
import { bevelPairApproaches } from "./bevel-pair-approaches"
import { routeAnglesAreConventional } from "./route-angle-validation"
import { chamferOrdinaryCorners } from "./chamfer-ordinary-corners"
import { spreadCoupledTuningLanes } from "./spread-coupled-tuning-lanes"
import { simplifyMatchedTraces } from "./simplify-matched-traces"
import { tuneCoupledLengths } from "./tune-coupled-lengths"
import { negotiateLanes } from "./negotiate-lanes"
import { pendingPackageExits } from "./pending-lane-certificates"
import { pairCouplingReports } from "./pair-coupling"
import { routedPathIsSelfClear } from "./length-tuning"
import {
  pairHasUnroutedNativePads,
  routeCoupledPairTopology,
} from "./coupled-pair-routing"
import { reduceOrdinaryTurns } from "./reduce-ordinary-turns"
import { BaseSolver } from "@tscircuit/solver-utils"
import type {
  GraphicsObject,
  Line,
  Point as GraphicsPoint,
} from "graphics-debug"
import { getObstacleGraphics } from "./get-obstacle-graphics"
import type {
  SimpleRouteJson,
  SolverOptions,
  Connection,
  ConnectionName,
  Trace,
  Point,
  Wire,
} from "./types"
import {
  fixedCopper,
  routeCopper,
  VectorScene,
  type Copper,
} from "./vector-scene"
import { GridVisibilitySearch } from "./grid-visibility"
import { VectorVisibilitySearch } from "./vector-visibility"
import { length, distance } from "./geometry"
import { windingOrders } from "./winding-orders"
import {
  assertLengthTargets,
  lengthConstraints,
  minimumLengthTargets,
  hasLengthConstraints,
  pairLengthReports,
} from "./route-lengths"
import { busLengthReports } from "./route-lengths"
import { spreadTuningLanes } from "./spread-tuning-lanes"
import { matchSmoothLengths } from "./smooth-length-tuning"
import { tuneLengthsWithDisplacement } from "./tune-lengths-with-displacement"
import { tuneLengths } from "./length-tuning"
import { layerColor } from "./layer-colors"

/** Untimed provisional approaches retain their existing escape-retry reserve.
 * Matching uses the work already allocated by the shared pipeline budget. */
export function getProvisionalCarrierSearchIterations({
  input,
  availableIterations,
  canNegotiateGeneratedSites,
}: {
  input: SimpleRouteJson
  availableIterations: number
  canNegotiateGeneratedSites: boolean
}): number {
  if (canNegotiateGeneratedSites && !hasLengthConstraints(input))
    return Math.min(availableIterations, 12000)
  return availableIterations
}
/** Routes on an implicit clearance-offset visibility graph in board-world mm.
 * Every step expands a geometric vertex or commits a complete lane. */
export class BusLanesSolver extends BaseSolver {
  readonly input: SimpleRouteJson
  readonly options: SolverOptions
  phase = "validate"
  failureCode: string | null = null
  traces: Trace[] = []
  private widths = new Map<string, number>()
  private fixed: Copper[] = []
  private orders: Connection[][] = []
  private attempt = 0
  private lane = 0
  private search?: VectorVisibilitySearch | GridVisibilitySearch
  private bestPartial: Trace[] = []
  private pairedTraces: Trace[] = []
  private isRefinement = false
  private pairVariant = 0
  private pairIndex = 0
  private congestionPass = 0
  private conflictingLanes = 0
  private independent?: Generator<Trace[], Trace[] | null>
  private independentAttempted = false
  private pairedNetwork?: Generator<void, Trace[] | null>
  private pairedNetworkAttempted = false
  private negotiated?: Generator<Trace[], Trace[] | null>
  private pendingExits?: Copper[]
  private pendingExitSearch?: Generator<void, Copper[]>
  private reservePackageExits?: boolean
  private pairSearch?: Generator<void, Trace[] | null>
  private reportedRoutes?: Array<{ trace: Trace; route: Trace["route"] }>
  private lengthStats?: {
    busLengths: ReturnType<typeof busLengthReports>
    pairLengths: ReturnType<typeof pairLengthReports>
    traceLengthsMm: Array<{ name: string | undefined; length: number }>
  }
  constructor(
    input: SimpleRouteJson,
    options: SolverOptions = {},
    private readonly terminalLayers: ReadonlyMap<string, string[]> = new Map(),
  ) {
    super()
    this.input = structuredClone(input)
    inheritCoupledPairCache({ input, clonedInput: this.input })
    this.options = options
    this.MAX_ITERATIONS = options.maxSearchIterations ?? 200000
  }
  /** Start an ordinary fresh solve with a different package-entry topology.
   * This does not restart refinement or validation probes. */
  static forPairVariant({
    input,
    options,
    variant,
  }: {
    input: SimpleRouteJson
    options: SolverOptions
    variant: number
  }): BusLanesSolver {
    const solver = new BusLanesSolver(input, options)
    solver.pairVariant = variant
    return solver
  }
  /** Rematch freshly computed carrier geometry after a pipeline refinement.
   * On failure, return control so the caller can choose another topology.
   * The ordinary output validator still checks every endpoint and copper edge. */
  static forRefinement(
    input: SimpleRouteJson,
    traces: Trace[],
    options: SolverOptions = {},
  ) {
    const solver = new BusLanesSolver(input, options)
    solver.isRefinement = true
    solver.initialize()
    if (solver.failed) return solver
    if (solver.search instanceof GridVisibilitySearch) solver.search.cancel()
    solver.search = undefined
    solver.traces = structuredClone(traces)
    solver.phase = "match"
    return solver
  }
  /** Accept already matched candidates through the ordinary output validator. */
  static forValidation(
    input: SimpleRouteJson,
    traces: Trace[],
    options: SolverOptions = {},
  ) {
    const solver = BusLanesSolver.forRefinement(input, traces, options)
    if (!solver.failed) solver.phase = "validate_output"
    return solver
  }
  getConstructorParams() {
    return [this.input, this.options]
  }
  getOutput() {
    if (!this.solved) throw Error(this.error ?? "Bus lanes are not solved")
    return {
      ...this.input,
      traces: [...(this.input.traces ?? []), ...this.traces],
    }
  }
  private fail(code: string, message: string) {
    this.failureCode = code
    this.error = message
    this.failed = true
    this.phase = "failed"
    if (this.search instanceof GridVisibilitySearch) this.search.cancel()
    this.pairedNetwork?.return(null)
    this.pairedNetwork = undefined
    this.pairSearch?.return(null)
    this.negotiated?.return(null)
    this.pendingExitSearch?.return([])
    this.pairSearch = undefined
    this.negotiated = undefined
    this.pendingExitSearch = undefined
  }
  tryFinalAcceptance() {
    this.pairedNetwork?.return(null)
    this.pairedNetwork = undefined
    this.independent?.return(null)
    this.independent = undefined
    if (!this.solved)
      this.fail(
        "search_budget_exhausted",
        "Vector visibility search budget exhausted",
      )
  }
  private initialize() {
    const input = this.input
    const outlineError = boardOutlineError(input.outline)
    if (outlineError) {
      this.fail("invalid_outline", outlineError)
      return
    }
    const names = new Set<string>()
    for (const c of input.connections) {
      if (names.has(c.name)) throw Error(`Duplicate connection ${c.name}`)
      names.add(c.name)
      if (c.pointsToConnect.length !== 2) {
        this.fail(
          "invalid_terminals",
          `${c.name}: exactly two terminals required`,
        )
        return
      }
      const [a, b] = c.pointsToConnect
      if (a.layers || b.layers || a.layer !== b.layer) {
        this.fail(
          "layer_change_required",
          `${c.name}: ${a.layer} → ${b.layer}; a common fixed layer is required; fanout handoff layers must agree`,
        )
        return
      }
      if (input.allowedLayers && !input.allowedLayers.includes(a.layer)) {
        this.fail(
          "forbidden_layer",
          `${c.name}: forbidden signal layer ${a.layer}`,
        )
        return
      }
      if (![a.x, a.y, b.x, b.y].every(Number.isFinite))
        throw Error("Nonfinite terminal")
      this.widths.set(
        c.name,
        c.nominalTraceWidth ?? c.width ?? input.minTraceWidth,
      )
    }
    for (const bus of input.buses ?? [])
      if (
        bus.maxLength !== undefined &&
        (!Number.isFinite(bus.maxLength) || bus.maxLength < 0)
      )
        throw Error("Invalid maximum bus length")
    for (const bus of input.buses ?? [])
      if (
        bus.minLength !== undefined &&
        (!Number.isFinite(bus.minLength) ||
          bus.minLength < 0 ||
          bus.minLength > (bus.maxLength ?? Infinity))
      )
        throw Error("Invalid minimum bus length")
    for (const bus of input.buses ?? []) {
      if (new Set(bus.connectionNames).size !== bus.connectionNames.length)
        throw Error("Duplicate member within a bus")
      if (
        bus.skewReference !== undefined &&
        !["range", "mean", "references"].includes(bus.skewReference)
      )
        throw Error("Unknown bus skew reference")
      if (bus.skewReference !== undefined && bus.maxLengthSkew === undefined)
        throw Error("A skew reference requires a maximum skew")
      if (bus.skewReference === "references") {
        const references = bus.referenceConnectionNames ?? []
        if (
          !references.length ||
          new Set(references).size !== references.length ||
          bus.connectionNames.every((name) => references.includes(name)) ||
          references.some(
            (name) =>
              !names.has(name) &&
              !input.traces?.some((trace) => trace.connection_name === name),
          )
        )
          throw Error("Invalid bus reference members")
      } else if (bus.referenceConnectionNames !== undefined)
        throw Error("Reference members require reference-relative skew")
    }
    for (const b of input.buses ?? [])
      if (
        b.maxLengthSkew !== undefined &&
        (!Number.isFinite(b.maxLengthSkew) || b.maxLengthSkew < 0)
      )
        throw Error("Invalid maximum length skew")
    for (const { names: members, tolerance } of lengthConstraints(input)) {
      if (!Number.isFinite(tolerance) || tolerance < 0)
        throw Error("Invalid maximum length skew")
      if (
        members.length < 1 ||
        new Set(members).size !== members.length ||
        members.some(
          (name) =>
            !names.has(name) &&
            !input.buses?.some((bus) =>
              bus.referenceConnectionNames?.includes(name),
            ),
        )
      )
        throw Error("Invalid length matching members")
    }
    const busWidths = new Map<ConnectionName, number>()
    for (const b of input.buses ?? [])
      for (const name of b.connectionNames) {
        const c = input.connections.find((c) => c.name === name)
        if (!c) throw Error(`Missing or duplicated bus member ${name}`)
        const layer = c.pointsToConnect[0].layer
        if (b.allowedLayers && !b.allowedLayers.includes(layer))
          throw Error(`${b.busId}: forbidden layer ${layer}`)
        const width = b.traceWidth
        if (width !== undefined) {
          const previousWidth = busWidths.get(name)
          if (previousWidth !== undefined && previousWidth !== width)
            throw Error("Overlapping buses request conflicting trace widths")
          busWidths.set(name, width)
          this.widths.set(name, width)
        }
      }
    for (const width of this.widths.values())
      if (!Number.isFinite(width) || width <= 0 || width < input.minTraceWidth)
        throw Error("Invalid trace width")
    this.fixed = fixedCopper(input)
    for (const c of input.connections)
      for (const p of c.pointsToConnect)
        this.fixed.push({
          a: p,
          b: p,
          layer: p.layer,
          radius: this.widths.get(c.name)! / 2,
          owners: [c.name, c.source_trace_id ?? c.name],
        })
    const negotiatePairs = this.useNegotiation
    const paired = new Set(
      negotiatePairs
        ? []
        : this.coupledPairs().flatMap((p) => p.connectionNames),
    )
    this.orders = windingOrders(
      input.connections.filter((c) => !paired.has(c.name)),
    )
    if (!input.connections.length) {
      this.solved = true
      this.phase = "solved"
      return
    }
    if (!negotiatePairs && this.coupledPairs().length) {
      this.phase = "coupled_pairs"
      return
    }
    this.phase = "route"
    this.startLane()
  }
  // Small independent buses still need paired topology negotiation, just as
  // movable dogbone handoffs need layer negotiation. A fixed pair corridor
  // cannot be repaired by retrying only the ordinary lanes' order.
  private get useNegotiation() {
    return (
      this.options.denseSearch &&
      (this.input.connections.length > 12 ||
        independentBusGroups(this.input) !== null ||
        this.input.connections.some(
          (c) => (this.terminalLayers.get(c.name)?.length ?? 0) > 1,
        ))
    )
  }
  private coupledPairs() {
    return (this.input.differentialPairs ?? []).filter(
      (p) => p.traceGap !== undefined || p.maxUncoupledLength !== undefined,
    )
  }
  private routePair() {
    const pair = this.coupledPairs()[this.pairIndex]
    if (!pair) {
      this.pairedTraces = structuredClone(this.traces)
      this.phase = "route"
      this.startLane()
      return
    }
    this.pairSearch ??= routeCoupledPairTopology({
      input: this.input,
      pair,
      fixed: [...this.fixed, ...this.traces.flatMap(routeCopper)],
      variant: this.pairVariant,
    })
    const step = this.pairSearch.next()
    if (!step.done) return
    if (!step.value) {
      this.fail(
        "coupled_routing_failed",
        "No legal coupled corridor and package approaches",
      )
      return
    }
    this.traces.push(...step.value)
    this.pairSearch = undefined
    this.pairIndex++
  }
  private scene(c: Connection) {
    return new VectorScene(this.input, c, this.widths.get(c.name)!, [
      ...this.fixed,
      ...this.traces.flatMap(routeCopper),
    ])
  }
  private startLane() {
    if (this.lane === this.orders[this.attempt].length) {
      this.phase = "match"
      return
    }
    const c = this.orders[this.attempt][this.lane],
      [a, b] = c.pointsToConnect
    const exitScene = this.pendingExits?.length
      ? new VectorScene(
          this.input,
          c,
          this.widths.get(c.name)!,
          this.pendingExits,
        )
      : undefined
    this.search = this.useNegotiation
      ? new GridVisibilitySearch(this.scene(c), a, b)
      : new VectorVisibilitySearch(
          this.scene(c),
          a,
          b,
          exitScene
            ? (path) =>
                path
                  .slice(1)
                  .reduce(
                    (cost, point, index) =>
                      cost +
                      distance(path[index], point) +
                      (exitScene.visible(path[index], point)
                        ? 0
                        : 10 * this.input.minTraceWidth),
                    0,
                  )
            : undefined,
        )
  }
  private retry() {
    if (this.traces.length > this.bestPartial.length)
      this.bestPartial = structuredClone(this.traces)
    if (this.options.denseSearch && this.attempt < 300) {
      const current = this.orders[this.attempt]
      const failed = current[this.lane]
      if (failed) {
        const next = [...current]
        next.splice(this.lane, 1)
        next.splice(
          Math.max(0, this.lane - 1 - Math.floor(this.attempt / 8)),
          0,
          failed,
        )
        const key = next.map((c) => c.name).join("\0")
        if (
          !this.orders
            .slice(0, this.attempt + 1)
            .some((order) => order.map((c) => c.name).join("\0") === key)
        )
          this.orders.splice(this.attempt + 1, 0, next)
      }
    }
    this.attempt++
    if (this.attempt >= this.orders.length) {
      this.traces = this.bestPartial
      this.fail(
        "no_planar_route",
        "No collision-free routing found in the vector visibility graph",
      )
      return
    }
    this.traces = structuredClone(this.pairedTraces)
    this.lane = 0
    this.startLane()
  }
  private route() {
    if (
      !this.useNegotiation &&
      this.input.buses?.length &&
      this.pendingExits === undefined
    ) {
      this.pendingExitSearch ??= pendingPackageExits(this.input, this.fixed)
      const step = this.pendingExitSearch.next()
      if (!step.done) return
      this.pendingExits = step.value
      this.pendingExitSearch = undefined
      this.startLane()
    }
    if (this.useNegotiation) {
      // Dense negotiation owns its searches; the initial lane search is unused.
      if (this.search instanceof GridVisibilitySearch) this.search.cancel()
      this.search = undefined
      if (!this.pairedNetworkAttempted) {
        this.pairedNetworkAttempted = true
        const constrained = new Set([
          ...(this.input.buses ?? []).flatMap((b) => b.connectionNames),
          ...(this.input.differentialPairs ?? []).flatMap(
            (p) => p.connectionNames,
          ),
        ])
        if (
          this.input.connections.some((c) => !constrained.has(c.name)) &&
          backwardFacingPackageTerminals(this.input)
        )
          this.pairedNetwork = routePairedNetwork(
            this.input,
            this.terminalLayers,
          )
      }
      if (this.pairedNetwork) {
        const state = this.pairedNetwork.next()
        if (!state.done) return
        this.pairedNetwork = undefined
        if (state.value) {
          this.traces = state.value
          this.phase = "match"
          return
        }
      }
      if (!this.independentAttempted) {
        this.independentAttempted = true
        const groups = independentBusGroups(this.input)
        if (groups)
          this.independent = routeIndependentBuses(
            groups,
            this.fixed,
            this.widths,
            (input, traces) => {
              const child = BusLanesSolver.forRefinement(
                input,
                traces,
                this.options,
              )
              child.step()
              if (!child.failed) child.step()
              const nativePair = (input.differentialPairs ?? []).some((pair) =>
                pairHasUnroutedNativePads(input, pair),
              )
              return child.solved &&
                (!nativePair ||
                  exteriorPairSpacingReports(input, child.traces).every(
                    (pair) => pair.matched,
                  ))
                ? child.traces
                : null
            },
          )
      }
      if (this.independent) {
        const state = this.independent.next()
        if (!state.done) {
          this.traces = state.value
          this.lane = this.traces.length
          return
        }
        this.independent = undefined
        if (state.value) {
          this.traces = state.value
          this.phase = "validate_output"
          return
        }
      }
      this.reservePackageExits ??= backwardFacingPackageTerminals(this.input)
      this.negotiated ??= negotiateLanes({
        input: this.input,
        connections: this.orders[0],
        fixedCopper: this.fixed,
        pairedTraces: this.pairedTraces,
        traceWidths: this.widths,
        reportProgress: (pass, conflicts) => {
          this.congestionPass = pass
          this.conflictingLanes = conflicts
        },
        terminalLayers: this.terminalLayers,
        enableTerminalReservations: () => this.reservePackageExits!,
        analyticFallback: this.options.analyticFallback,
      })
      const step = this.negotiated.next()
      if (!step.done) {
        this.traces = step.value
        this.lane = this.traces.length - this.pairedTraces.length
        return
      }
      if (!step.value) {
        this.fail(
          "no_planar_route",
          "Negotiated lane search exhausted without a complete route",
        )
        return
      }
      this.traces = step.value
      this.phase = "match"
      return
    }
    const s = this.search!
    s.step()
    if (s.solved) {
      const c = this.orders[this.attempt][this.lane]
      this.traces.push({
        type: "pcb_trace",
        pcb_trace_id: `bus_lane_${c.name}`,
        connection_name: c.name,
        source_trace_id: c.source_trace_id ?? c.name,
        route: reduceOrdinaryTurns(
          s.result,
          this.scene(c),
          0,
          false,
          s instanceof VectorVisibilitySearch ? s.pathCost : undefined,
        ).map((p) => ({
          route_type: "wire",
          x: p.x,
          y: p.y,
          layer: c.pointsToConnect[0].layer,
          width: this.widths.get(c.name)!,
        })),
      })
      this.lane++
      this.startLane()
    } else if (
      s.failed ||
      s.expanded >=
        (this.options.maxLaneIterations ??
          (s instanceof GridVisibilitySearch ? 1_000_000 : 4000))
    ) {
      if (s instanceof GridVisibilitySearch) s.cancel()
      this.retry()
    }
  }
  private match() {
    const input = this.input
    const original = this.traces
    const fixed = this.fixed
    // Native pad pairs have no fixed dogbone enclosing their local tuning
    // pocket. Keep residual corrections inside packages during every rematch.
    // Mixed inputs retain the established fixed-handoff tuning behavior.
    const packageOnlyPairTuning =
      this.coupledPairs().length > 0 &&
      (input.differentialPairs ?? []).every((pair) =>
        pairHasUnroutedNativePads(input, pair),
      )
    const compactCorridors = new WeakSet<Trace[]>()
    const demandPackedCorridors = new WeakSet<Trace[]>()
    const narrowCorridors = new WeakSet<Trace[]>()
    const packBanks =
      this.options.smoothTuning && original.some((t) => t.coupledSection)
    function* candidates() {
      // Try the unchanged corridor once before opening new space. Exhausting
      // every tiny corner-trim variation first repeats the same blocked tuning
      // work; retain those refinements as fallbacks after compact banks.
      yield original
      if (packBanks) {
        const busNames = new Set(input.buses?.flatMap((b) => b.connectionNames))
        if (
          (input.allowedLayers?.length ?? input.layerCount) === 2 &&
          original.some((t) => !busNames.has(t.connection_name!))
        ) {
          const highDemand = highDemandPairedLanes(input, original).size > 0
          for (const multiplier of highDemand
            ? [12, 14, 16, 10, 8]
            : [10, 8, 12, 14, 16]) {
            const spread = spreadCoupledTuningLanes(
              input,
              original,
              input.minTraceWidth * multiplier,
              "dogleg",
              true,
            )
            if (spread) {
              compactCorridors.add(spread)
              demandPackedCorridors.add(spread)
              yield spread
            }
          }
        }
        // Fold the banks into the unused center first. Ordered, staggered
        // entries preserve lane topology without pushing every run outward.
        // Dense shared layers may need wider interior banks for all timing
        // groups, including a long address/control bus with its own clock.
        for (const multiplier of (input.buses?.length ?? 0) > 1
          ? [5, 6, 8, 12, 16, 20]
          : [5, 6, 8, 12]) {
          const spread = spreadCoupledTuningLanes(
            input,
            original,
            input.minTraceWidth * multiplier,
            "interior",
          )
          if (spread) {
            if (multiplier < 8) narrowCorridors.add(spread)
            compactCorridors.add(spread)
            yield spread
          }
        }
        for (const multiplier of [8, 12]) {
          const spread = spreadCoupledTuningLanes(
            input,
            original,
            input.minTraceWidth * multiplier,
          )
          if (spread) {
            compactCorridors.add(spread)
            yield spread
          }
        }
      }
      if (packBanks) yield original
      const rounded = roundCoupledReturnBends(input, original, fixed)
      if (rounded.some((t, i) => t !== original[i])) yield rounded
      if (original.some((t) => t.coupledSection)) {
        for (const multiplier of packBanks
          ? [20, 16, 6, 4]
          : [20, 16, 12, 8, 6, 4]) {
          const spread = spreadCoupledTuningLanes(
            input,
            original,
            input.minTraceWidth * multiplier,
          )
          if (spread) yield spread
        }
        for (const multiplier of [8, 12, 6, 16, 4, 20]) {
          const spread = spreadCoupledTuningLanes(
            input,
            original,
            input.minTraceWidth * multiplier,
            "diagonal",
          )
          if (spread) yield spread
        }
        return
      }
      const width = Math.max(...original.map((t) => (t.route[0] as Wire).width))
      for (const multiplier of [16, 24, 28, 32]) {
        const spread = spreadTuningLanes(input, original, width * multiplier)
        if (spread) yield spread
      }
    }
    let error: unknown
    const attemptedShapes = new Set<string>()
    let triedOriginal = false
    for (const corridor of candidates()) {
      const quickOriginal = packBanks && corridor === original && !triedOriginal
      // Narrow probes get one complete tuning attempt. Repeating approach
      // bevel searches in an undersized pocket costs time without adding area.
      const quickCorridor = quickOriginal || narrowCorridors.has(corridor)
      if (corridor === original) triedOriginal = true
      // Preserve the original package handoffs while allocating tuning space;
      // only then refine the paired approach geometry of this candidate.
      const refinements = function* (fixed: Copper[], smooth?: boolean) {
        yield corridor
        if (quickCorridor) return
        if (smooth) yield refinePairApproaches(input, corridor, fixed)
        if (smooth && corridor.some((t) => t.coupledSection))
          for (const trim of [
            2.75, 2.5, 2.25, 2, 3, 1.5, 1, 0.5, 0.25, 0.125, 0.0625, 0.03125,
          ])
            yield bevelPairApproaches(input, corridor, fixed, trim)
      }
      for (const refined of refinements(
        this.fixed,
        this.options.smoothTuning,
      )) {
        // Bevels change copper length. Retry smaller trims before choosing a
        // wider tuning bank, so a legal corner never breaks tight pair matching.
        for (const trim of this.options.smoothTuning
          ? quickCorridor
            ? [1.5]
            : [1.5, 0.75, 0.375, 0.1875, 0.09375, 0.046875, 0.0234375]
          : [0]) {
          const candidate = alignCoupledSectionBoundaries(
            input,
            trim
              ? chamferOrdinaryCorners(input, refined, this.fixed, trim)
              : refined,
          )
          const shapeKey = JSON.stringify(
            candidate.map((t) => [t.route, t.coupledSection, t.curvedSegments]),
          )
          if (attemptedShapes.has(shapeKey)) continue
          // The default cheap probe must not suppress the full-budget fallback.
          if (
            !quickOriginal ||
            this.options.originalCorridorTuningCandidates !== undefined
          )
            attemptedShapes.add(shapeKey)
          if (
            this.options.smoothTuning &&
            !routeAnglesAreConventional(candidate)
          ) {
            error = Error("No clear conventional approach corners")
            continue
          }
          if (
            sharedPairSpacingReports(input, candidate).some((p) => !p.matched)
          ) {
            error = Error("Pair approach refinement separated the shared rails")
            continue
          }
          try {
            const targets = minimumLengthTargets(input, candidate)
            assertLengthTargets(input, targets)
            if (!this.options.smoothTuning) {
              this.traces = tuneLengths(input, candidate, targets)
            } else if (candidate.some((trace) => trace.coupledSection)) {
              // Narrow banks need more curve period/offset combinations.
              // Keep that extra bounded work local to packed candidates.
              let maxCandidates = 16384
              if (quickOriginal) maxCandidates = 512
              if (corridor === original)
                maxCandidates =
                  this.options.originalCorridorTuningCandidates ?? maxCandidates
              else if (demandPackedCorridors.has(corridor))
                maxCandidates = 65536
              const packMeanders =
                quickOriginal || compactCorridors.has(corridor)
              this.traces = tuneCoupledLengths(
                { input, traces: candidate },
                {
                  maxCandidates,
                  packMeanders,
                  packageOnlyPairTuning,
                  protectPairedTerminalVias:
                    this.options.protectPairedTerminalVias,
                },
              )
            } else {
              this.traces = matchSmoothLengths({
                input,
                traces: candidate,
                targets,
                packageOnlyPairTuning,
              })
            }
            if (this.options.smoothTuning)
              this.traces = simplifyMatchedTraces(input, this.traces)
            if (
              this.options.smoothTuning &&
              !routeAnglesAreConventional(this.traces)
            )
              throw Error("Length tuning introduced a sharp corner")
            if (
              sharedPairSpacingReports(input, this.traces).some(
                (p) => !p.matched,
              )
            )
              throw Error("Length tuning separated the shared pair rails")
            if (
              packageOnlyPairTuning &&
              exteriorPairSpacingReports(input, this.traces).some(
                (pair) => !pair.matched,
              )
            )
              throw Error("Length tuning separated the exterior pair rails")
            this.phase = "validate_output"
            return
          } catch (e) {
            error = e
          }
        }
      }
    }
    // A connected layout can still leave no room for length matching. Try
    // the remaining lane orders before declaring the timing group impossible.
    if (
      !this.isRefinement &&
      !this.useNegotiation &&
      this.attempt + 1 < this.orders.length
    ) {
      this.pairedTraces = structuredClone(
        original.filter((trace) => trace.coupledSection),
      )
      this.retry()
      this.phase = "route"
      return
    }
    if (
      this.options.smoothTuning &&
      !original.some((trace) => trace.coupledSection)
    ) {
      try {
        this.acceptDisplacedLayout(original)
        return
      } catch (e) {
        error = e
      }
    }
    this.fail("length_matching_failed", String(error))
    return
  }
  /**
   * Last length-matching attempt for uncoupled lanes. The layout is
   * validated here rather than in the `validate_output` phase, so one that
   * misses a bound counts as one more failed matching attempt; the carrier
   * layers it gave the connections are then taken back off the input.
   */
  private acceptDisplacedLayout(original: Trace[]): void {
    const terminalLayersBefore = this.input.connections.map((connection) =>
      connection.pointsToConnect.map((point) => point.layer),
    )
    try {
      this.matchWithDisplacement(original)
      this.validateOutput()
    } catch (error) {
      for (const [
        connectionIndex,
        connection,
      ] of this.input.connections.entries())
        for (const [pointIndex, point] of connection.pointsToConnect.entries())
          point.layer = terminalLayersBefore[connectionIndex]![pointIndex]!
      throw error
    }
  }
  /** The lanes missing the most length take room from unfinished neighbors,
   * on any carrier layer their terminals reach. Connections adopt the layer
   * their lane ends on. */
  private matchWithDisplacement(original: Trace[]): void {
    const input = this.input
    const candidate = chamferOrdinaryCorners(input, original, this.fixed)
    const targets = minimumLengthTargets(input, candidate)
    assertLengthTargets(input, targets)
    this.traces = tuneLengthsWithDisplacement({
      input,
      traces: candidate,
      targets,
      terminalLayers: this.terminalLayers,
    })
    for (const trace of this.traces) {
      const connection = input.connections.find(
        (candidate) => candidate.name === trace.connection_name,
      )!
      for (const point of connection.pointsToConnect)
        point.layer = (trace.route[0] as Wire).layer
    }
    this.traces = simplifyMatchedTraces(input, this.traces)
    if (!routeAnglesAreConventional(this.traces))
      throw Error("Length tuning introduced a sharp corner")
  }
  private validateOutput() {
    if (this.options.smoothTuning && !routeAnglesAreConventional(this.traces))
      throw Error("Final route has a nonconventional corner")
    for (const c of this.input.connections) {
      const t = this.traces.find((t) => t.connection_name === c.name)
      if (!t) throw Error("Missing lane")
      if (
        t.route.length < 2 ||
        t.route.some(
          (p) =>
            !Number.isFinite(p.x) ||
            !Number.isFinite(p.y) ||
            p.route_type !== "wire" ||
            !Number.isFinite(p.width) ||
            p.width <= 0,
        )
      )
        throw Error("Invalid lane geometry")
      if (
        t.route.some(
          (p) =>
            p.route_type !== "wire" || p.layer !== c.pointsToConnect[0].layer,
        )
      )
        throw Error("Carrier layer does not match its terminals")
      const scene = this.scene(c)
      if (
        !routedPathIsSelfClear(
          t.route,
          this.widths.get(c.name)! / 2 + scene.margin,
        )
      )
        throw Error("Final self-clearance violation")
      if (
        distance(t.route[0], c.pointsToConnect[0]) > 1e-8 ||
        distance(t.route.at(-1)!, c.pointsToConnect[1]) > 1e-8
      )
        throw Error("Broken lane endpoints")
      for (let i = 1; i < t.route.length; i++) {
        const a = t.route[i - 1],
          b = t.route[i],
          dx = Math.abs(a.x - b.x),
          dy = Math.abs(a.y - b.y)
        if (
          a.route_type !== "wire" ||
          b.route_type !== "wire" ||
          a.layer !== b.layer
        )
          throw Error("Forbidden layer transition")
        if (
          Math.min(dx, dy) > 1e-8 &&
          Math.abs(dx - dy) > 1e-8 &&
          !t.curvedSegments?.includes(i)
        )
          throw Error("Non-octilinear segment")
        if (!scene.visible(a, b))
          throw Error("Final copper clearance violation")
      }
    }
    if (
      [
        ...busLengthReports(this.input, this.traces),
        ...pairLengthReports(this.input, this.traces),
      ].some((b) => b.toleranceMm !== null && !b.matched)
    )
      throw Error("Final bus length skew violation")
    if (
      busLengthReports(this.input, this.traces).some(
        (b) => !b.withinLengthLimit || !b.aboveMinimumLength,
      )
    )
      throw Error("Final absolute bus length violation")
    if (pairCouplingReports(this.input, this.traces).some((p) => !p.matched))
      throw Error("Final pair spacing or uncoupled length violation")
    this.phase = "solved"
    this.solved = true
  }
  _step() {
    try {
      if (this.phase === "validate") this.initialize()
      else if (this.phase === "coupled_pairs") this.routePair()
      else if (this.phase === "route") this.route()
      else if (this.phase === "match") this.match()
      else if (this.phase === "validate_output") this.validateOutput()
    } catch (e) {
      this.fail("constraint_error", String(e))
    }
    this.progress = this.lane / Math.max(1, this.input.connections.length)
    // Searches yield frequently while the committed copper remains unchanged.
    // Refresh measurements on route replacement, including in-place Trace
    // objects whose route array was replaced during final cleanup.
    if (
      !this.reportedRoutes ||
      this.reportedRoutes.length !== this.traces.length ||
      this.reportedRoutes.some(
        (old, i) =>
          old.trace !== this.traces[i] || old.route !== this.traces[i].route,
      )
    ) {
      this.reportedRoutes = this.traces.map((trace) => ({
        trace,
        route: trace.route,
      }))
      this.lengthStats = {
        busLengths: busLengthReports(this.input, this.traces),
        pairLengths: pairLengthReports(this.input, this.traces),
        traceLengthsMm: this.traces.map((t) => ({
          name: t.connection_name,
          length: length(t.route),
        })),
      }
    }
    this.stats = {
      ...this.lengthStats,
      phase: this.phase,
      algorithm: "octilinear_visibility",
      attempt: this.attempt,
      lane: this.lane,
      totalLanes: this.input.connections.length,
      congestionPass: this.congestionPass,
      conflictingLanes: this.conflictingLanes,
      vertices:
        (this.search instanceof VectorVisibilitySearch
          ? this.search.vertices.length
          : 0) ?? 0,
      expandedVertices: this.search?.expanded ?? 0,
      frontier:
        (this.search instanceof VectorVisibilitySearch
          ? this.search.open.length
          : 0) ?? 0,
      failureCode: this.failureCode,
    }
  }
  visualize(): GraphicsObject {
    const { rects, circles } = getObstacleGraphics(this.input.obstacles)
    const lines: Line[] = []
    const points: GraphicsPoint[] = []
    for (const copper of fixedCopper({ ...this.input, obstacles: [] })) {
      if (distance(copper.a, copper.b) < 1e-9)
        circles.push({
          center: copper.a,
          radius: copper.radius,
          layer: copper.layer,
          fill: "transparent",
          stroke: layerColor(copper.layer),
        })
      else
        lines.push({
          points: [
            { x: copper.a.x, y: copper.a.y },
            { x: copper.b.x, y: copper.b.y },
          ],
          strokeWidth: copper.radius * 2,
          strokeColor: layerColor(copper.layer),
          layer: copper.layer,
          label: `Fixed fanout [${copper.layer}]`,
        })
    }
    for (const t of this.traces)
      lines.push({
        points: t.route.map(({ x, y }) => ({ x, y })),
        strokeWidth: (t.route[0] as Wire).width,
        strokeColor: layerColor((t.route[0] as Wire).layer),
        layer: (t.route[0] as Wire).layer,
        label: t.connection_name,
      })
    for (const c of this.input.connections)
      for (const [i, p] of c.pointsToConnect.entries())
        points.push({
          ...p,
          color: i ? "#d97706" : "#2563eb",
          label: `${c.name} ${i ? "target" : "source"} [${p.layer}]`,
        })
    if (
      this.search instanceof VectorVisibilitySearch &&
      this.phase === "route"
    ) {
      const layer =
        this.orders[this.attempt][this.lane]?.pointsToConnect[0].layer
      for (const edge of this.search.visibleEdges)
        lines.push({
          points: edge,
          strokeWidth: 0.02,
          strokeColor: "#67e8f980",
          layer,
        })
      for (const n of this.search.open.values().slice(0, 80))
        points.push({ ...this.search.vertices[n.id], color: "#06b6d4", layer })
      lines.push({
        points: this.search.currentPath(),
        strokeColor: "#f43f5e",
        strokeWidth: 0.09,
        layer,
      })
    }
    return {
      title: `Vector bus lanes · ${this.phase}`,
      lines,
      points,
      rects,
      circles,
    }
  }
}

