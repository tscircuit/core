import { getComponentPad } from "./get-component-pad"
import {
  surfaceBridgeEligible,
  surfaceCarrierLayers,
} from "./route-surface-bridge"
import { effectiveCarrierLayers } from "./effective-carrier-layers"
import {
  getLengthOnlyPairsOfMatchedBuses,
  getSharedLayersOfLengthOnlyPairs,
} from "./length-only-pairs-of-matched-buses"
import { nativeGroupsEligible, routeNativeGroups } from "./route-native-groups"
import {
  pinnedNativeBusesEligible,
  routePinnedNativeBuses,
} from "./route-pinned-native-buses"
import {
  SingleLayerConnectivitySolver,
  type SingleLayerConnectivityOptions,
} from "./single-layer-connectivity-solver"
import {
  nativeSingleCarrierEligible,
  routeMatchedNativeSingleCarrier,
  type NativeSingleCarrierOptions,
} from "./route-matched-native-single-carrier"
import { withInferredSurfaceLayers } from "./effective-carrier-layers"
import { withSkewRoundoffReserve } from "./skew-roundoff-reserve"
import { initialSignalDogbones } from "./initial-signal-dogbones"
import { resiteUncoupledPairDogbones } from "./resite-uncoupled-pair-dogbones"
import { routeMultiTerminalBuses } from "./route-multi-terminal-buses"
import { routeGeneratedSignalSites } from "./route-generated-signal-sites"
import { independentBusGroups } from "./route-independent-buses"
import { routeFreshIndependentBuses } from "./route-fresh-independent-buses"
import { retargetGeneratedEscape } from "./retarget-generated-escape"
import { joinSignalEscapes } from "./join-signal-escapes"
import {
  finishGeneratedSurfaceCarriers,
  type CompletedGeneratedSurfaceCarriers,
} from "./finish-generated-surface-carriers"
import { joinedSignalGeometryIsValid } from "./joined-signal-geometry"
import { tuneGeneratedPairEscapes } from "./tune-generated-pair-escapes"
import { routeFreshSurfaceBuses } from "./route-fresh-surface-buses"
import { rebalancePairEscapes } from "./rebalance-pair-escapes"
import { createTerminalViaClearanceChecker } from "./terminal-via-clearance"
import {
  compactEnvelopeCandidate,
  type CompactionMode,
} from "./compact-envelope"
import {
  carrierCompactionView,
  signalEnvelope,
} from "./carrier-compaction-view"
import {
  compactMatchingGroups,
  matchingGroupsSupportEnvelope,
} from "./compact-matching-groups"
import { compactUnconstrainedLanes } from "./compact-unconstrained-lanes"
import { routeFreshSharedBuses } from "./route-fresh-shared-buses"
import { boardOutlineError } from "./board-outline"
import { routeSharedLayerBuses } from "./route-shared-layer-buses"
import { simplifyMatchedTraces } from "./simplify-matched-traces"
import { routeBackwardPackageBuses } from "./route-backward-package-buses"
import type { RepairedBusDogbones } from "./repair-bus-dogbones"
import { exteriorPairSpacingReports } from "./exterior-pair-spacing"
import { shortenPairApproaches } from "./shorten-pair-approaches"
import {
  busLengthReports,
  pairLengthReports,
  hasLengthConstraints,
} from "./route-lengths"
import { extendPackageCoupling } from "./extend-package-coupling"
import { routeAlternateSignalDogbones } from "./alternate-signal-dogbones"
import { backwardFacingPackageTerminals } from "./backward-facing-package-terminals"
import { isUnroutedComponentPad } from "./is-unrouted-component-pad"
import {
  rematchTrappedSignalDogbones,
  type RematchedSignalDogbones,
} from "./rematch-trapped-signal-dogbones"
import { getNextRoutingRequest } from "./get-next-routing-request"
import { getEscapeSiteReservations } from "./escape-site-reservations"
import { getRoutingRequestKey } from "./get-routing-request-key"
import { getSealedPendingPads } from "./pending-via-sites"
import { BaseSolver } from "@tscircuit/solver-utils"
import {
  getCopperLayerNames,
  getRouteViaSpanLayers,
} from "@tscircuit/fanout-solver"
import {
  BusLanesSolver,
  getProvisionalCarrierSearchIterations,
} from "./bus-lanes-solver"
import type {
  Connection,
  ConnectionName,
  Obstacle,
  PcbPortId,
  PlannedRoute,
  SimpleRouteJson,
  SolverOptions,
  Terminal,
  Trace,
} from "./types"

/** Keeping a via site out makes a bus harder to route, and it is not always
 * possible. A protected route may search this many times as long as the plain
 * plan before the plain routes are kept. The ten Core DDR boards route the
 * same at 2, 4 and 8: the one protection that succeeds (A13) needs 1.1, and
 * a larger factor only spends longer on attempts that fail (A64). */
const PROTECTED_ROUTE_SEARCH_FACTOR = 4

export interface BusLanesPipelineOptions extends SolverOptions {
  fanout?: "auto" | "none"
  /** Elapsed routing budget, checked at each cooperative solver step. Native
   * multi-group routing defaults to five minutes, including failed alternatives.
   * Pinned native cohorts receive this budget per occupied inner carrier. */
  maxRoutingTimeMs?: number
  /** Default matched goal includes timing and differential coupling. Connectivity
   * explicitly requests only pad-to-pad routing and copper DRC on one carrier. */
  goal?: "matched" | "connectivity"
  connectivity?: SingleLayerConnectivityOptions
  /** Native paired backbones, whole-copper matching and movable controllers
   * on a single inner carrier. All numerical settings are board-space mm. */
  singleCarrier?: NativeSingleCarrierOptions
  /** Keep a via site free for each package pad that a later request still
   * connects, before any strategy is chosen (see
   * `getEscapeSiteReservations`). Auto reserves a fresh joint bus request and
   * every request of a via-in-pad board; other staged requests need an
   * explicit decision. Child requests never reserve again. */
  reserveEscapeSites?: boolean | "auto"
  /** A later stage routes more buses. Automatic reservations require all bus
   * terminals together, before any bus copper has been committed. */
  hasLaterBusRequest?: boolean
}

function canRouteOnPadLayers(input: SimpleRouteJson): boolean {
  const coupledNames = new Set(
    input.differentialPairs
      ?.filter(
        (pair) =>
          pair.traceGap !== undefined || pair.maxUncoupledLength !== undefined,
      )
      .flatMap((pair) => pair.connectionNames),
  )
  // Joint matching needs a bounded coupled reference and a shared carrier.
  // Buses assigned to separate carriers retain their existing lane matching.
  const needsGroupedRouting = input.buses?.some((bus) => {
    if (
      bus.connectionNames.length < 2 ||
      bus.maxLengthSkew === undefined ||
      bus.connectionNames.every((name) => coupledNames.has(name))
    )
      return false
    const hasCoupledReference = input.differentialPairs?.some(
      (pair) =>
        pair.maxUncoupledLength !== undefined &&
        pair.connectionNames.every((name) =>
          bus.connectionNames.includes(name),
        ),
    )
    if (!hasCoupledReference) return true
    const carrierDomains = input.connections
      .filter((connection) => bus.connectionNames.includes(connection.name))
      .map((connection) =>
        effectiveCarrierLayers(input, connection).filter(
          (layer) => layer !== connection.pointsToConnect[0].layer,
        ),
      )
    return !carrierDomains[0]?.some((layer) =>
      carrierDomains.every((layers) => layers.includes(layer)),
    )
  })
  return (
    input.connections.length > 0 &&
    input.connections.every(
      (connection) =>
        (surfaceBridgeEligible(input, connection) ||
          (!needsGroupedRouting &&
            surfaceCarrierLayers({ input, connection }).length > 0)) &&
        connection.pointsToConnect.every((point) =>
          isUnroutedComponentPad(input, connection, point),
        ),
    )
  )
}

/** Board-world points in mm, +X right, +Y up. Adds owned terminal approaches;
 * the interconnect solver retains its strict fixed-layer contract. */
export class BusLanesPipelineSolver extends BaseSolver {
  readonly input: SimpleRouteJson
  private readonly routingInput: SimpleRouteJson
  readonly options: BusLanesPipelineOptions
  phase = "resolve_layers"
  traces: Trace[] = []
  failureCode: string | null = null
  private connectivitySolver?: SingleLayerConnectivitySolver
  private nativeSingleCarrier?: Generator<void, Trace[] | null>
  private routingDeadline = Infinity
  private nativeGroupsActive = false
  private acceptedTraces?: Trace[]
  /** The route this request planned for the next one on its board, once
   * solved. The caller hands it to that request as `plannedRoute`. */
  nextRequestPlannedRoute?: PlannedRoute
  /** `input.plannedRoute`, when it was planned for exactly this request. */
  private plannedTraces?: Trace[]
  private nextRequestPlanning?: Generator<void, void>
  private envelopeOptimization?: Generator<void, void>
  /** Runs only after a complete accepted route exists. A budget interrupt or
   * exception restores that private snapshot, never mutable work-in-progress. */
  protected *optimizeEnvelope(): Generator<void, void> {
    if (!this.options.smoothTuning) return
    const before = signalEnvelope(this.acceptedTraces!)
    const started = performance.now()
    this.stats = {
      ...this.stats,
      envelopeOptimization: {
        beforeAreaMm2: before.areaMm2,
        afterAreaMm2: before.areaMm2,
        milliseconds: 0,
      },
    }
    let cohortStarted: number | undefined
    let protectVias = false
    // Independent neighborhoods avoid trapping a flexible bank behind a small
    // rigid-bank improvement. Only the best validated branch is published.
    let anchor = this.acceptedTraces!
    try {
      for (const mode of [
        "conservative",
        "coordinated",
        "flexible",
        "guarded",
      ] as CompactionMode[]) {
        // Once a neighborhood gains 5%, avoid expensive alternative searches.
        // This is a work limit, not an acceptance threshold or a per-board promise.
        if (
          mode !== "conservative" &&
          signalEnvelope(this.acceptedTraces!).areaMm2 <=
            signalEnvelope(anchor).areaMm2 * 0.95
        )
          break
        if (mode === "flexible" && protectVias) continue
        if (mode === "guarded" && !protectVias) continue
        let branch = mode === "conservative" ? this.acceptedTraces! : anchor
        // The pinned fallback is a single bounded proposal; repeating it adds
        // substantial work near fixed via lands for negligible additional area.
        for (let pass = 0; pass < (mode === "guarded" ? 1 : 2); pass++) {
          const original = branch
          let viaRejected = false
          let improvedBest = false
          const previousBounds = signalEnvelope(original)
          const view = carrierCompactionView(this.routingInput, original)
          if (!view) return
          const viaClearance = view.carriers.map((trace) =>
            createTerminalViaClearanceChecker(view.input, trace),
          )
          const candidate = yield* compactEnvelopeCandidate(
            view.input,
            view.carriers,
            mode,
          )
          if (candidate === view.carriers) break
          // A truncated cutting-plane search can retain a small collision. Back off
          // the displacement toward the accepted geometry; all direction, curve and
          // length bounds remain valid under this interpolation.
          for (const fraction of [
            1, 0.999, 0.99, 0.95, 0.9, 0.75, 0.5, 0.25, 0.1,
          ]) {
            const carriers = candidate.map((trace, i) => ({
              ...trace,
              route: trace.route.map((point, j) => ({
                ...point,
                x:
                  view.carriers[i].route[j].x +
                  (point.x - view.carriers[i].route[j].x) * fraction,
                y:
                  view.carriers[i].route[j].y +
                  (point.y - view.carriers[i].route[j].y) * fraction,
              })),
            }))
            if (carriers.some((trace, i) => !viaClearance[i](trace.route))) {
              viaRejected = true
              continue
            }
            const complete = view.join(carriers)
            const after = signalEnvelope(complete)
            if (
              !Number.isFinite(after.areaMm2) ||
              after.areaMm2 >= previousBounds.areaMm2 - 1e-6 ||
              (mode === "conservative" &&
                (after.minX < previousBounds.minX - 1e-8 ||
                  after.maxX > previousBounds.maxX + 1e-8 ||
                  after.minY < previousBounds.minY - 1e-8 ||
                  after.maxY > previousBounds.maxY + 1e-8))
            )
              continue
            if (
              complete.some(
                (trace) =>
                  !joinedSignalGeometryIsValid({
                    input: this.routingInput,
                    trace,
                    smoothTuning: this.options.smoothTuning,
                  }),
              )
            )
              continue
            const validator = BusLanesSolver.forValidation(
              view.input,
              carriers,
              this.options,
            )
            try {
              while (!validator.solved && !validator.failed) {
                validator.step()
                yield
              }
              if (
                !validator.solved ||
                exteriorPairSpacingReports(view.input, carriers).some(
                  (r) => !r.matched,
                )
              )
                continue
              branch = complete
              if (
                after.areaMm2 <
                signalEnvelope(this.acceptedTraces!).areaMm2 - 1e-6
              ) {
                improvedBest = true
                this.acceptedTraces = structuredClone(complete)
                this.stats = {
                  ...this.stats,
                  envelopeOptimization: {
                    beforeAreaMm2: before.areaMm2,
                    afterAreaMm2: after.areaMm2,
                    milliseconds: performance.now() - started,
                  },
                }
              }
              break
            } finally {
              if (!validator.solved && !validator.failed)
                validator.tryFinalAcceptance()
            }
          }
          if (branch === original) {
            if (mode !== "conservative" && pass === 0 && viaRejected)
              protectVias = true
            break
          }
          if (mode !== "conservative" && !improvedBest) break
          if (
            mode !== "conservative" &&
            previousBounds.areaMm2 - signalEnvelope(branch).areaMm2 <
              previousBounds.areaMm2 * 1e-5
          )
            break
        }
        if (mode === "conservative") anchor = this.acceptedTraces!
      }
      if (
        this.routingInput.allowedLayers?.length &&
        this.routingInput.allowedLayers.every(
          (layer) => layer !== "top" && layer !== "bottom",
        ) &&
        matchingGroupsSupportEnvelope(this.routingInput, this.acceptedTraces!)
      ) {
        const view = carrierCompactionView(
          this.routingInput,
          this.acceptedTraces!,
        )
        if (view) {
          cohortStarted = performance.now()
          this.stats = {
            ...this.stats,
            envelopeOptimization: {
              ...this.stats.envelopeOptimization,
              cohortBeforeAreaMm2: signalEnvelope(this.acceptedTraces!).areaMm2,
            },
          }
          for (const carriers of compactMatchingGroups(
            view.input,
            view.carriers,
            this.options,
          )) {
            if (carriers) {
              const complete = view.join(carriers)
              if (
                complete.some(
                  (trace) =>
                    !joinedSignalGeometryIsValid({
                      input: this.routingInput,
                      trace,
                      smoothTuning: this.options.smoothTuning,
                    }),
                )
              )
                continue
              const area = signalEnvelope(complete).areaMm2
              if (
                area < signalEnvelope(this.acceptedTraces!).areaMm2 - 1e-6 &&
                exteriorPairSpacingReports(this.routingInput, complete).every(
                  (r) => r.matched,
                )
              ) {
                // Validate the complete carrier set as well as the active
                // cohort, so shared ownership and cross-group constraints
                // cannot invalidate an earlier local improvement.
                const validator = BusLanesSolver.forValidation(
                  view.input,
                  carriers,
                  this.options,
                )
                try {
                  while (!validator.solved && !validator.failed) {
                    validator.step()
                    yield
                  }
                  if (!validator.solved) continue
                } finally {
                  if (!validator.solved && !validator.failed)
                    validator.tryFinalAcceptance()
                }
                this.acceptedTraces = structuredClone(complete)
                this.stats = {
                  ...this.stats,
                  envelopeOptimization: {
                    ...this.stats.envelopeOptimization,
                    beforeAreaMm2: before.areaMm2,
                    afterAreaMm2: area,
                    milliseconds: performance.now() - started,
                  },
                }
              }
            }
            yield
          }
        }
      }
    } finally {
      this.stats = {
        ...this.stats,
        envelopeOptimization: {
          ...this.stats.envelopeOptimization,
          milliseconds: performance.now() - started,
          ...(cohortStarted === undefined
            ? {}
            : { cohortMilliseconds: performance.now() - cohortStarted }),
        },
      }
    }
  }

  private finishAccepted(early: boolean) {
    const optimization = this.envelopeOptimization
    this.envelopeOptimization = undefined
    try {
      optimization?.return()
    } catch (error) {
      this.stats = { ...this.stats, optimizationCleanupError: String(error) }
    }
    if (
      !this.acceptedTraces ||
      this.acceptedTraces.some(
        (trace) =>
          !joinedSignalGeometryIsValid({
            input: this.routingInput,
            trace,
            smoothTuning: this.options.smoothTuning,
          }),
      )
    )
      throw Error("Final pad-to-pad signal geometry is invalid")
    this.traces = structuredClone(this.acceptedTraces)
    this.stats = { ...this.stats, optimizationStoppedEarly: early }
    if (!early && this.input.pendingRoutingAccess?.[0]?.buses?.length) {
      this.nextRequestPlanning = this.planNextRequest()
      this.phase = "plan_next_request"
      return
    }
    this.finishSolved()
  }

  private finishSolved(): void {
    this.nextRequestPlanning = undefined
    this.solved = true
    this.failed = false
    this.error = null
    this.failureCode = null
    this.phase = "solved"
    this.progress = 1
  }

  /** Routes `request` as a child of this solver, one step per step of this
   * one, within this solver's remaining time. Null if it does not route. */
  private *routeChild(
    request: SimpleRouteJson,
    maxIterations = Infinity,
  ): Generator<void, BusLanesPipelineSolver | null> {
    const solver = new BusLanesPipelineSolver(
      { ...request, pendingRoutingAccess: undefined, plannedRoute: undefined },
      {
        ...this.options,
        reserveEscapeSites: false,
        maxRoutingTimeMs: Number.isFinite(this.routingDeadline)
          ? Math.max(1, this.routingDeadline - performance.now())
          : undefined,
      },
    )
    solver.MAX_ITERATIONS = Math.min(solver.MAX_ITERATIONS, maxIterations)
    this.MAX_ITERATIONS += solver.MAX_ITERATIONS
    while (!solver.solved && !solver.failed) {
      solver.step()
      yield
    }
    return solver.solved ? solver : null
  }

  /** Routes the next bus on the board this request leaves and keeps that
   * route for its request. While the two buses seal a pad a later request
   * starts from, one via site of that pad is kept out of both: the next bus
   * is planned again and this bus is rerouted around the plan. */
  private *planNextRequest(): Generator<void, void> {
    const [next, ...later] = this.input.pendingRoutingAccess!
    const plain = yield* this.routeChild(
      getNextRoutingRequest(this.input, {
        ownTraces: this.traces,
        keepouts: [],
      }),
    )
    if (!plain) return
    const maxIterations = PROTECTED_ROUTE_SEARCH_FACTOR * plain.iterations
    const keepouts: Obstacle[] = []
    const protectedPcbPortIds: PcbPortId[] = []
    let ownTraces = this.traces
    let plannedTraces = plain.traces
    for (;;) {
      const sealed = getSealedPendingPads(
        {
          ...this.input,
          connections: [...this.input.connections, ...next!.connections],
          pendingRoutingAccess: later,
        },
        [...ownTraces, ...plannedTraces],
      )
      if (!sealed.length) break
      keepouts.push(...sealed.flatMap((pad) => pad.viaSiteKeepouts))
      protectedPcbPortIds.push(...sealed.map((pad) => pad.pcb_port_id))
      const protectedPlan = yield* this.routeChild(
        getNextRoutingRequest(this.input, { ownTraces: [], keepouts }),
        maxIterations,
      )
      const reroute =
        protectedPlan &&
        (yield* this.routeChild(
          {
            ...this.input,
            obstacles: [...this.input.obstacles, ...keepouts],
            traces: [...(this.input.traces ?? []), ...protectedPlan.traces],
          },
          maxIterations,
        ))
      if (!reroute) {
        // No route keeps these pads open: the plain routes stay.
        protectedPcbPortIds.length = 0
        ownTraces = this.traces
        plannedTraces = plain.traces
        break
      }
      ownTraces = reroute.traces
      plannedTraces = protectedPlan.traces
    }
    if (protectedPcbPortIds.length)
      this.stats = { ...this.stats, protectedPcbPortIds }
    this.traces = ownTraces
    this.nextRequestPlannedRoute = {
      requestKey: getRoutingRequestKey(
        getNextRoutingRequest(this.input, { ownTraces, keepouts: [] }),
        this.options,
      ),
      traces: plannedTraces,
    }
  }

  private sharedPackages?: Generator<void, RepairedBusDogbones | null>
  private backwardPackages?: Generator<void, RepairedBusDogbones | null>
  private child?: BusLanesSolver
  private escapes: Trace[] = []
  private attempt = 0
  private completedLanes: Trace[] = []
  private remainingInput?: SimpleRouteJson
  private followingInput?: SimpleRouteJson
  private siteRematch?: Generator<void, RematchedSignalDogbones>
  // Pairs with an uncoupled budget: re-site fresh dogbones that leave no
  // coupled corridor out of the package before the first negotiation.
  private initialPairResite?: Generator<void, RematchedSignalDogbones>
  private initialPairResiteContext?: {
    laneInput: SimpleRouteJson
    terminalLayers: Map<ConnectionName, string[]>
  }
  private packageCoupling?: Generator<void, Trace[]>
  private terminalLayers = new Map<string, string[]>()
  private hasNativeCarrierAlternatives = false
  private canNegotiateGeneratedSites = false
  private carrierStrategy:
    | { name: "preferred"; startedAtIteration: 0 }
    | {
        name: "native_fallback"
        startedAtIteration: number
        reason: string
      } = { name: "preferred", startedAtIteration: 0 }
  private surfaceFinishing?: Generator<
    void,
    CompletedGeneratedSurfaceCarriers | null
  >
  /** The request as supplied, before escape site reservations. */
  private readonly suppliedInput: SimpleRouteJson
  constructor(input: SimpleRouteJson, options: BusLanesPipelineOptions = {}) {
    super()
    if (
      options.maxRoutingTimeMs !== undefined &&
      (!Number.isFinite(options.maxRoutingTimeMs) ||
        options.maxRoutingTimeMs <= 0)
    )
      throw Error("Routing time budget must be a positive finite number")
    this.routingDeadline =
      options.maxRoutingTimeMs === undefined
        ? Infinity
        : performance.now() + options.maxRoutingTimeMs
    let requestInput = input
    // A site between pads is chosen together with the sites of the request's
    // lane terminals, so one stage of a staged bus cannot choose it for the
    // other stages. With via-in-pad a pending pad keeps the spot under itself,
    // which no lane terminal of any stage needs.
    const isFreshJointBusRequest =
      !input.traces?.length && !options.hasLaterBusRequest
    const reserveEscapeSites =
      options.reserveEscapeSites === true ||
      (options.reserveEscapeSites === "auto" &&
        (input.allowViaInPad === true || isFreshJointBusRequest))
    if (reserveEscapeSites)
      requestInput = {
        ...input,
        obstacles: [...input.obstacles, ...getEscapeSiteReservations(input)],
      }
    this.suppliedInput = input
    this.input = structuredClone(requestInput)
    let routingInput = withInferredSurfaceLayers(this.input)
    // Native grouped/carrier matching uses fixed length windows. The generated
    // fanout path instead compacts paired tuning after matching; keep numerical
    // room for that cleanup without changing the native matching strategies.
    const usesPinnedNativeRouting =
      options.fanout !== "none" &&
      !nativeGroupsEligible(routingInput) &&
      !nativeSingleCarrierEligible(routingInput) &&
      pinnedNativeBusesEligible(routingInput)
    const usesNativeMatching =
      options.fanout !== "none" &&
      (usesPinnedNativeRouting ||
        nativeGroupsEligible(routingInput) ||
        nativeSingleCarrierEligible(routingInput))
    if (!usesNativeMatching)
      routingInput = withSkewRoundoffReserve(routingInput)
    this.routingInput = routingInput
    this.options = { smoothTuning: true, denseSearch: true, ...options }
    this.stats = { carrierStrategy: this.carrierStrategy.name }
    const plannedRoute = this.input.plannedRoute
    if (
      plannedRoute &&
      plannedRoute.requestKey === getRoutingRequestKey(this.input, this.options)
    )
      this.plannedTraces = plannedRoute.traces
    // Surface routing negotiates carrier layers and owned approaches before
    // matching and control repair. Its aggregate work reserve includes those
    // stages; an explicitly supplied search budget remains authoritative.
    const searchBudget =
      canRouteOnPadLayers(this.routingInput) ||
      nativeSingleCarrierEligible(this.routingInput) ||
      usesPinnedNativeRouting
        ? 2000000
        : 200000
    this.MAX_ITERATIONS =
      (options.maxSearchIterations ?? searchBudget) *
      Math.max(1, requestInput.layerCount)
    const outlineError = boardOutlineError(this.input.outline)
    if (outlineError) {
      this.failed = true
      this.error = outlineError
      this.failureCode = "invalid_outline"
      this.phase = "failed"
      return
    }
    if (
      this.routingInput.connections.some(
        (connection) => connection.pointsToConnect.length > 2,
      )
    ) {
      this.nativeSingleCarrier = routeMultiTerminalBuses(
        this.routingInput,
        this.options,
      )
      this.phase = "route_multi_terminal_buses"
    } else if (options.goal === "connectivity") {
      if (options.fanout === "none")
        throw Error("Connectivity routing requires local terminal vias")
      this.connectivitySolver = new SingleLayerConnectivitySolver(
        requestInput,
        options.connectivity,
      )
      this.phase = "connectivity_route"
    } else if (
      options.fanout !== "none" &&
      (usesPinnedNativeRouting || nativeGroupsEligible(this.routingInput))
    ) {
      this.nativeGroupsActive = true
      this.routingDeadline =
        performance.now() +
        (options.maxRoutingTimeMs ??
          300000 *
            (usesPinnedNativeRouting
              ? new Set(
                  this.routingInput.connections.flatMap((c) =>
                    effectiveCarrierLayers(this.routingInput, c),
                  ),
                ).size || 1
              : 1))
      this.nativeSingleCarrier = (
        usesPinnedNativeRouting ? routePinnedNativeBuses : routeNativeGroups
      )(this.routingInput, options.singleCarrier, (state) => {
        this.phase = state.stage
        this.traces = state.traces
        this.stats = {
          ...this.stats,
          nativeGroups: {
            stage: state.stage,
            pass: state.pass,
            collisions: state.collisions,
            unfinished: state.unfinished,
            groupName: state.groupName,
            completedConnections: state.completedConnections,
          },
        }
      })
      this.phase = "native_group_escapes"
    } else if (
      options.fanout !== "none" &&
      nativeSingleCarrierEligible(this.routingInput)
    ) {
      this.nativeSingleCarrier = routeMatchedNativeSingleCarrier(
        this.routingInput,
        options.singleCarrier,
        (state) => {
          this.phase = state.stage
          this.traces = state.traces
          this.stats = {
            ...this.stats,
            nativeSingleCarrier: {
              stage: state.stage,
              pass: state.pass,
              collisions: state.collisions,
              unfinished: state.unfinished,
            },
          }
        },
      )
      this.phase = "native_pair_approaches"
    }
  }
  private isNegotiableTerminal(
    connection: Connection,
    point: Terminal,
  ): boolean {
    if (getComponentPad({ input: this.routingInput, connection, point }))
      return true
    if (!point.layers?.length || !point.layers.includes(point.layer))
      return false
    const physical = getCopperLayerNames(this.routingInput.layerCount)
    return !!this.routingInput.traces?.some(
      (trace) =>
        (trace.connection_name === connection.name ||
          (connection.source_trace_id !== undefined &&
            trace.source_trace_id === connection.source_trace_id)) &&
        trace.route.some((via) => {
          if (
            via.route_type !== "via" ||
            Math.hypot(via.x - point.x, via.y - point.y) > 1e-8
          )
            return false
          const span = getRouteViaSpanLayers({
            fromLayer: via.from_layer,
            toLayer: via.to_layer,
            layers: via.layers,
            layerNames: physical,
            allowBlindAndBuriedVias:
              this.routingInput.allowBlindAndBuriedVias ?? false,
          })
          return point.layers!.every(
            (layer) => physical.includes(layer) && span.includes(layer),
          )
        }),
    )
  }
  getConstructorParams() {
    return [this.suppliedInput, this.options]
  }
  getOutput() {
    if (!this.solved)
      throw Error(this.error ?? "Bus lane pipeline is not solved")
    return {
      ...this.input,
      traces: [...(this.input.traces ?? []), ...this.traces],
    }
  }
  tryFinalAcceptance() {
    if (this.solved) return
    if (this.acceptedTraces) {
      this.finishAccepted(true)
      return
    }
    this.surfaceFinishing?.return(null)
    this.surfaceFinishing = undefined
    this.nativeSingleCarrier?.return(null)
    this.nativeSingleCarrier = undefined
    this.sharedPackages?.return(null)
    this.sharedPackages = undefined
    this.backwardPackages?.return(null)
    this.backwardPackages = undefined
    this.packageCoupling?.return([])
    this.packageCoupling = undefined
    this.siteRematch?.return({ connections: [], escapes: [] })
    this.siteRematch = undefined
    this.initialPairResite?.return({ connections: [], escapes: [] })
    this.initialPairResite = undefined
    this.child?.tryFinalAcceptance()
    this.failureCode = "search_budget_exhausted"
    this.traces = []
  }
  private childOptions(reserveForControls = false): BusLanesPipelineOptions {
    const remaining = Math.max(1, this.MAX_ITERATIONS - this.iterations)
    const reserve = reserveForControls
      ? Math.min(200000, Math.floor(remaining / 4))
      : 0
    return {
      ...this.options,
      analyticFallback:
        this.options.analyticFallback ||
        (this.carrierStrategy.name === "native_fallback" &&
          hasLengthConstraints(this.routingInput)),
      // Keep the aggregate pipeline budget. Restarting a dense bus at the
      // old per-layer cutoff discards compatible computed alternatives just
      // before they converge. Unconstrained controls retain a work reserve.
      maxSearchIterations:
        this.options.maxSearchIterations ?? Math.max(1, remaining - reserve),
    }
  }
  private retryWithNativeCarriers(reason: string): boolean {
    if (
      this.carrierStrategy.name !== "preferred" ||
      !this.hasNativeCarrierAlternatives ||
      this.acceptedTraces ||
      this.iterations >= this.MAX_ITERATIONS
    )
      return false
    this.surfaceFinishing?.return(null)
    this.surfaceFinishing = undefined
    this.sharedPackages?.return(null)
    this.sharedPackages = undefined
    this.backwardPackages?.return(null)
    this.backwardPackages = undefined
    this.packageCoupling?.return([])
    this.packageCoupling = undefined
    this.siteRematch?.return({ connections: [], escapes: [] })
    this.siteRematch = undefined
    this.initialPairResite?.return({ connections: [], escapes: [] })
    this.initialPairResite = undefined
    this.child?.tryFinalAcceptance()
    this.child = undefined
    this.escapes = []
    this.completedLanes = []
    this.remainingInput = undefined
    this.followingInput = undefined
    this.attempt = 0
    this.carrierStrategy = {
      name: "native_fallback",
      startedAtIteration: this.iterations,
      reason,
    }
    this.phase = "retry_native_carriers"
    this.progress = 0
    this.stats = {
      ...this.stats,
      carrierStrategy: this.carrierStrategy.name,
      carrierStrategyStartedAtIteration:
        this.carrierStrategy.startedAtIteration,
      carrierStrategyReason: reason,
    }
    return true
  }
  private *finishIndependentCarrier({
    input,
    traces,
    escapes,
  }: {
    input: SimpleRouteJson
    traces: Trace[]
    escapes: Trace[]
  }): Generator<void, { traces: Trace[]; escapes: Trace[] }> {
    const original = this.escapes
    try {
      this.escapes = escapes
      const finished = yield* this.finishPackageCoupling(input, traces)
      return { traces: finished, escapes: this.escapes }
    } finally {
      this.escapes = original
    }
  }
  private *finishPackageCoupling(
    input: SimpleRouteJson,
    lanes: Trace[],
  ): Generator<void, Trace[]> {
    let refined = yield* extendPackageCoupling(input, lanes)
    if (exteriorPairSpacingReports(input, refined).every((r) => r.matched))
      return refined
    refined = yield* extendPackageCoupling(
      input,
      shortenPairApproaches(input, refined),
      { preserveMatching: false },
    )
    if (exteriorPairSpacingReports(input, refined).some((r) => !r.matched))
      throw Error(
        "Pair approaches still separate outside native package fanouts",
      )
    const tunedEscapes = yield* tuneGeneratedPairEscapes(
      input,
      refined,
      this.escapes,
      this.options,
    )
    if (tunedEscapes) {
      this.escapes = tunedEscapes.escapes
      return tunedEscapes.traces
    }
    if (input.buses?.some((b) => b.maxLength !== undefined)) {
      const repaired = yield* rebalancePairEscapes(
        input,
        refined,
        this.escapes,
        this.options,
      )
      if (repaired) {
        this.escapes = repaired.escapes
        return repaired.traces
      }
    }
    const matcher = BusLanesSolver.forRefinement(input, refined, this.options)
    try {
      while (!matcher.solved && !matcher.failed) {
        matcher.step()
        yield
      }
      if (!matcher.solved)
        throw Error(matcher.error ?? "Package approach length matching failed")
      const ceilings = new Map(
        busLengthReports(input, refined).map((b) => [
          b.busId,
          Math.max(
            ...b.lengths.map(
              (l) => l.totalLengthMm ?? Number.POSITIVE_INFINITY,
            ),
          ),
        ]),
      )
      if (
        busLengthReports(input, matcher.traces).some(
          (b) =>
            Math.max(
              ...b.lengths.map(
                (l) => l.totalLengthMm ?? Number.POSITIVE_INFINITY,
              ),
            ) >
            ceilings.get(b.busId)! + 1e-6,
        )
      )
        throw Error("Package refinement increased the bus length target")
      if (
        exteriorPairSpacingReports(input, matcher.traces).some(
          (r) => !r.matched,
        )
      )
        throw Error("Package approach matching separated the pair")
      return matcher.traces
    } finally {
      if (!matcher.solved && !matcher.failed) matcher.tryFinalAcceptance()
    }
  }
  private prepare() {
    if (this.options.fanout === "none") {
      this.child = new BusLanesSolver(this.routingInput, this.options)
      return
    }
    const physicalLayers = getCopperLayerNames(this.routingInput.layerCount)
    if (
      this.routingInput.allowedLayers?.some(
        (layer) => !physicalLayers.includes(layer),
      )
    )
      throw Error("Allowed signal layer is not in the physical stack")
    const layers = physicalLayers.filter(
      (layer) =>
        !this.routingInput.allowedLayers ||
        this.routingInput.allowedLayers.includes(layer),
    )
    if (!layers.length) throw Error("No allowed signal layers")
    // Matching buses constrain total copper lengths, not carrier-layer identity.
    // Only differential partners require a shared carrier layer.
    const names = new Set(this.routingInput.connections.map((c) => c.name))
    for (const bus of this.routingInput.buses ?? [])
      if (bus.connectionNames.some((name) => !names.has(name)))
        throw Error("Unknown bus member")
    const groups = this.routingInput.connections.map((c) => new Set([c.name]))
    for (const members of [
      ...(this.routingInput.differentialPairs ?? []).map(
        (p) => p.connectionNames,
      ),
    ]) {
      const related = groups.filter((g) => members.some((n) => g.has(n)))
      if (members.some((n) => !related.some((g) => g.has(n))))
        throw Error("Unknown bus or differential pair member")
      const merged = new Set(related.flatMap((g) => [...g]))
      for (const group of related) groups.splice(groups.indexOf(group), 1)
      groups.push(merged)
    }
    // Co-locate small matching cohorts when they fit a fair share of the
    // available stack and their handoffs permit it. This is a routing preference,
    // not a bus invariant: oversized or mixed-handoff buses remain separate,
    // and a failed first allocation retries without bus-wide co-location.
    const layerShare = Math.ceil(
      this.routingInput.connections.length / layers.length,
    )
    const balancedCohorts = this.attempt === 0
    for (const bus of balancedCohorts ? (this.routingInput.buses ?? []) : []) {
      const related = groups.filter((group) =>
        bus.connectionNames.some((name) => group.has(name)),
      )
      const merged = new Set(related.flatMap((group) => [...group]))
      if (merged.size > layerShare) continue
      const relatedBuses = (this.routingInput.buses ?? []).filter((candidate) =>
        candidate.connectionNames.some((name) => merged.has(name)),
      )
      const members = this.routingInput.connections.filter((connection) =>
        merged.has(connection.name),
      )
      if (
        !layers.some(
          (layer) =>
            relatedBuses.every(
              (candidate) =>
                !candidate.allowedLayers ||
                candidate.allowedLayers.includes(layer),
            ) &&
            members.every((connection) =>
              connection.pointsToConnect.every(
                (point) =>
                  (point.layers ?? [point.layer]).includes(layer) ||
                  isUnroutedComponentPad(this.routingInput, connection, point),
              ),
            ),
        )
      )
        continue
      for (const group of related) groups.splice(groups.indexOf(group), 1)
      groups.push(merged)
    }
    groups.sort((a, b) => b.size - a.size)
    const load = new Map(layers.map((l) => [l, 0]))
    const targets = new Map<string, string>()
    for (const group of groups) {
      const buses = (this.routingInput.buses ?? []).filter((b) =>
        b.connectionNames.some((n) => group.has(n)),
      )
      const members = this.routingInput.connections.filter((c) =>
        group.has(c.name),
      )
      const allowed = layers.filter(
        (layer) =>
          buses.every(
            (b) => !b.allowedLayers || b.allowedLayers.includes(layer),
          ) &&
          members.every((connection) =>
            connection.pointsToConnect.every(
              (point) =>
                (point.layers ?? [point.layer]).includes(layer) ||
                isUnroutedComponentPad(this.routingInput, connection, point),
            ),
          ),
      )
      if (!allowed.length)
        throw Error(
          "Bus/pair has no common allowed signal layer; existing fanout handoffs cannot be dogboned again",
        )
      const preferred = buses
        .flatMap((b) => [b.preferredLayer, ...(b.preferredLayers ?? [])])
        .filter((l): l is string => !!l)
      const countVias = (l: string) =>
        members
          .flatMap((c) => c.pointsToConnect)
          .filter((p) => !(p.layers ?? [p.layer]).includes(l)).length
      const rank = (l: string) =>
        preferred.includes(l) ? preferred.indexOf(l) : preferred.length
      const layerCost = new Map(
        allowed.map((layer) => [
          layer,
          countVias(layer) +
            this.routingInput.obstacles.filter(
              (o) => o.componentId && o.layers.includes(layer),
            ).length /
              8,
        ]),
      )
      const retryOrder = new Map(
        allowed.map((layer) => {
          const peers = allowed.filter(
            (other) =>
              rank(other) === rank(layer) &&
              layerCost.get(other) === layerCost.get(layer),
          )
          return [
            layer,
            (peers.indexOf(layer) -
              (this.attempt % peers.length) +
              peers.length) %
              peers.length,
          ]
        }),
      )
      allowed.sort((a, b) => {
        // Prefer explicit signal-layer intent, then balance via count against
        // pad-field congestion. Empty compatible layers retain zero-via routes.
        const via = layerCost.get(a)! - layerCost.get(b)!
        const crossingCost = (layer: string) => {
          const cross = (
            p: { x: number; y: number },
            q: { x: number; y: number },
            r: { x: number; y: number },
          ) => (q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x)
          let crossings = 0
          for (const member of members)
            for (const other of this.routingInput.connections) {
              if (targets.get(other.name) !== layer) continue
              const [p, q] = member.pointsToConnect,
                [r, s] = other.pointsToConnect
              if (
                cross(p, q, r) * cross(p, q, s) < 0 &&
                cross(r, s, p) * cross(r, s, q) < 0
              )
                crossings++
            }
          return crossings * (this.attempt === 1 ? 0 : 4) + load.get(layer)!
        }
        return (
          (group.size > 2
            ? rank(a) - rank(b) || via || crossingCost(a) - crossingCost(b)
            : via ||
              4 * (rank(a) - rank(b)) + crossingCost(a) - crossingCost(b)) ||
          retryOrder.get(a)! - retryOrder.get(b)!
        )
      })
      // Reconsider equally good layers without discarding load balancing.
      // Selecting the second-ranked layer for every group puts independent
      // buses onto the same crowded layer instead of exploring an alternative.
      const target = allowed[0]
      for (const name of group) targets.set(name, target)
      load.set(target, load.get(target)! + group.size)
    }
    const widths = this.routingInput.connections.map(
      (c) =>
        (this.routingInput.buses ?? []).find((b) =>
          b.connectionNames.includes(c.name),
        )?.traceWidth ??
        c.nominalTraceWidth ??
        c.width ??
        this.routingInput.minTraceWidth,
    )
    // The shared site matcher uses a conservative width while reserving sites.
    const dogboneOptions = {
      targetLayers: targets,
      viaDiameter: this.routingInput.minViaPadDiameter ?? 0.6,
      viaHoleDiameter: this.routingInput.minViaHoleDiameter ?? 0.3,
      traceWidth: Math.max(this.routingInput.minTraceWidth, ...widths),
      clearance:
        this.routingInput.minTraceToPadEdgeClearance ??
        this.routingInput.defaultObstacleMargin ??
        0.075,
      boardEdgeClearance: this.routingInput.minBoardEdgeClearance,
      holeToHoleClearance:
        this.routingInput.minViaHoleEdgeToViaHoleEdgeClearance,
    }
    const result = initialSignalDogbones(
      this.routingInput,
      dogboneOptions,
      this.attempt,
    )
    this.escapes = result.traces.map((t) => ({
      ...t,
      source_trace_id:
        this.routingInput.connections.find((c) => c.name === t.connection_name)
          ?.source_trace_id ?? t.connection_name,
    })) as Trace[]
    this.canNegotiateGeneratedSites = !!(
      this.routingInput.traces?.length &&
      this.options.denseSearch &&
      this.options.smoothTuning &&
      !this.routingInput.differentialPairs?.length &&
      this.routingInput.connections.every(
        (connection) =>
          connection.pointsToConnect.some((point) =>
            isUnroutedComponentPad(this.routingInput, connection, point),
          ) &&
          connection.pointsToConnect.every((point) =>
            this.isNegotiableTerminal(connection, point),
          ),
      )
    )
    // Generated approaches may change sites during congestion negotiation.
    // Existing handoffs retain their manufactured copper and reachable layers.
    const terminalLayers = new Map<string, string[]>()
    this.hasNativeCarrierAlternatives = false
    // Length-only pairs of a matched bus are negotiated as two separate
    // lanes. Both legs are offered only the layers they share; lane
    // negotiation and its candidate selection keep the two on one layer.
    const lengthOnlyPairs = getLengthOnlyPairsOfMatchedBuses(this.routingInput)
    const lengthOnlyPartners = new Set(
      lengthOnlyPairs.flatMap((pair) => pair.connectionNames),
    )
    const hasMultiTerminalBranches = this.routingInput.connections.some(
      (connection) => connection.parentConnectionName !== undefined,
    )
    const partnerLayers = new Map<ConnectionName, string[]>()
    for (const connection of this.routingInput.connections) {
      // Branch handoffs retain every permitted layer of their manufactured vias.
      if (
        hasMultiTerminalBranches &&
        connection.pointsToConnect.every((point) => point.layers !== undefined)
      ) {
        const reachable = effectiveCarrierLayers(
          this.routingInput,
          connection,
        ).filter((layer) =>
          connection.pointsToConnect.every((point) =>
            point.layers!.includes(layer),
          ),
        )
        if (lengthOnlyPartners.has(connection.name))
          partnerLayers.set(connection.name, reachable)
        else if (reachable.length > 1)
          terminalLayers.set(connection.name, reachable)
        continue
      }
      const explicitPadLayer = connection.pointsToConnect.every((point) =>
        this.routingInput.allowedLayers?.includes(point.layer),
      )
      if (
        !explicitPadLayer &&
        groups.some((group) => group.size > 2 && group.has(connection.name))
      )
        continue
      const vias = this.escapes
        .filter((t) => t.connection_name === connection.name)
        .flatMap((t) => t.route.filter((p) => p.route_type === "via"))
      if (vias.length !== 2) continue
      const supported = layers.filter(
        (layer) =>
          (this.routingInput.buses ?? []).every(
            (bus) =>
              !bus.connectionNames.includes(connection.name) ||
              !bus.allowedLayers ||
              bus.allowedLayers.includes(layer),
          ) &&
          vias.every((via) =>
            (
              via.layers ??
              physicalLayers.slice(
                Math.min(
                  physicalLayers.indexOf(via.from_layer),
                  physicalLayers.indexOf(via.to_layer),
                ),
                Math.max(
                  physicalLayers.indexOf(via.from_layer),
                  physicalLayers.indexOf(via.to_layer),
                ) + 1,
              )
            ).includes(layer),
          ),
      )
      // Preserve the established non-pad search first. Newly supported native
      // carriers participate only after that strategy has actually failed.
      const available = supported.filter(
        (layer) =>
          this.carrierStrategy.name === "native_fallback" ||
          vias.every(
            (via) =>
              layer !== via.from_layer ||
              this.routingInput.allowedLayers?.includes(layer),
          ),
      )
      if (available.length < supported.length)
        this.hasNativeCarrierAlternatives = true
      if (lengthOnlyPartners.has(connection.name))
        partnerLayers.set(connection.name, available)
      else if (available.length > 1)
        terminalLayers.set(connection.name, available)
    }
    // A leg whose approach is fixed (supplied copper, or a net with more pads)
    // runs on the layer its escape ends on, so its partner is offered that.
    for (const connection of result.connections) {
      const point = connection.pointsToConnect[0]
      if (
        lengthOnlyPartners.has(connection.name) &&
        !partnerLayers.has(connection.name) &&
        point &&
        "layer" in point
      )
        partnerLayers.set(connection.name, [point.layer])
    }
    for (const [name, shared] of getSharedLayersOfLengthOnlyPairs({
      pairs: lengthOnlyPairs,
      reachableLayers: partnerLayers,
    }))
      terminalLayers.set(name, shared)
    this.terminalLayers = terminalLayers
    const laneInput: SimpleRouteJson = {
      ...this.routingInput,
      connections: result.connections as SimpleRouteJson["connections"],
      traces: [...(this.routingInput.traces ?? []), ...this.escapes],
    }
    const independentGroups = independentBusGroups(laneInput)
    const fixedEscapeSites = terminalLayers.size === 0
    const allEscapesGenerated =
      !this.routingInput.traces?.length &&
      this.escapes.length === 2 * this.routingInput.connections.length
    const smallCarrierGroups = independentGroups?.every(
      (group) => group.connections.length <= 12,
    )
    if (
      this.options.smoothTuning &&
      this.options.denseSearch &&
      independentGroups &&
      fixedEscapeSites &&
      allEscapesGenerated &&
      smallCarrierGroups
    ) {
      this.sharedPackages = routeFreshIndependentBuses({
        input: laneInput,
        groups: independentGroups,
        escapes: this.escapes,
        options: this.childOptions(),
        maxSteps: Math.floor((this.MAX_ITERATIONS - this.iterations) / 2),
        finish: (context) => this.finishIndependentCarrier(context),
      })
      return
    }
    const buses = this.routingInput.buses ?? []
    const hasMaxBusLength = buses.some((bus) => bus.maxLength !== undefined)
    const hasMinBusLength = buses.some((bus) => bus.minLength !== undefined)
    const hasBusLengthSkew = buses.some(
      (bus) => bus.maxLengthSkew !== undefined,
    )
    const hasDifferentialPairs = Boolean(
      this.routingInput.differentialPairs?.length,
    )
    const hasTimingConstraints =
      hasMaxBusLength ||
      hasMinBusLength ||
      hasBusLengthSkew ||
      hasDifferentialPairs
    // Untimed buses try ordinary lane routing first; retain surface-site search
    // on the first retry when that simpler allocation cannot complete.
    let surfaceRoutingAttempt = 0
    if (!hasTimingConstraints) surfaceRoutingAttempt = 1
    const needsSharedSurfaceRouting = buses.length > 1 || hasMaxBusLength
    if (
      this.attempt === surfaceRoutingAttempt &&
      this.options.smoothTuning &&
      this.options.denseSearch &&
      needsSharedSurfaceRouting &&
      canRouteOnPadLayers(this.routingInput) &&
      !independentGroups
    ) {
      this.sharedPackages = routeFreshSurfaceBuses(
        this.routingInput,
        laneInput,
        this.escapes,
        terminalLayers,
        this.childOptions(),
      )
      return
    }
    const busNames = new Set(laneInput.buses?.flatMap((b) => b.connectionNames))
    const multilayerBus = (laneInput.buses ?? []).some(
      (bus) =>
        new Set(
          laneInput.connections
            .filter((connection) =>
              bus.connectionNames.includes(connection.name),
            )
            .map((connection) => connection.pointsToConnect[0].layer),
        ).size > 1,
    )
    const pairsPerLayer = new Map<string, number>()
    for (const pair of laneInput.differentialPairs ?? []) {
      const layer = laneInput.connections.find(
        (c) => c.name === pair.connectionNames[0],
      )!.pointsToConnect[0].layer
      pairsPerLayer.set(layer, (pairsPerLayer.get(layer) ?? 0) + 1)
    }
    // A standalone pair sharing a bus layer disables independent bus routing.
    // Match the buses first, then route standalone pairs before the controls.
    const deferStandalonePairs = [...pairsPerLayer.values()].some(
      (count) => count > 1,
    )
    const constrained = new Set([
      ...busNames,
      ...(laneInput.differentialPairs ?? [])
        .filter(
          (p) =>
            !deferStandalonePairs ||
            p.connectionNames.some((name) => busNames.has(name)),
        )
        .flatMap((p) => p.connectionNames),
    ])
    const matching = laneInput.connections.filter((c) =>
      constrained.has(c.name),
    )
    const remaining = laneInput.connections.filter(
      (c) => !constrained.has(c.name),
    )
    // The reference routes and tunes bus corridors before placing unrelated
    // controls, so those controls cannot consume space required for matching.
    const direction = laneInput.connections
      .filter((c) => busNames.has(c.name))
      .reduce(
        (sum, c) => ({
          x: sum.x + c.pointsToConnect[1].x - c.pointsToConnect[0].x,
          y: sum.y + c.pointsToConnect[1].y - c.pointsToConnect[0].y,
        }),
        { x: 0, y: 0 },
      )
    if (
      !multilayerBus &&
      this.attempt === 0 &&
      deferStandalonePairs &&
      (laneInput.buses?.length ?? 0) > 1 &&
      this.options.smoothTuning &&
      this.options.denseSearch &&
      (this.routingInput.buses?.some((bus) => bus.maxLength !== undefined) ||
        Math.abs(direction.x) > Math.abs(direction.y) ||
        backwardFacingPackageTerminals({
          ...this.routingInput,
          connections: this.routingInput.connections.filter((c) =>
            busNames.has(c.name),
          ),
        }))
    ) {
      const freshSites =
        layers.length === 2 &&
        !this.routingInput.allowBlindAndBuriedVias &&
        this.escapes.length === 2 * this.routingInput.connections.length &&
        backwardFacingPackageTerminals({
          ...this.routingInput,
          connections: this.routingInput.connections.filter((c) =>
            busNames.has(c.name),
          ),
        }) &&
        this.routingInput.connections.every(
          (c) =>
            c.pointsToConnect.length === 2 &&
            c.pointsToConnect.every((p) =>
              isUnroutedComponentPad(this.routingInput, c, p),
            ),
        )
      this.sharedPackages = (
        freshSites ? routeFreshSharedBuses : routeSharedLayerBuses
      )(
        this.routingInput,
        laneInput,
        this.escapes,
        terminalLayers,
        this.childOptions(),
      )
      return
    }
    if (
      !multilayerBus &&
      this.attempt === 0 &&
      this.options.smoothTuning &&
      this.options.denseSearch &&
      Math.abs(direction.y) >= Math.abs(direction.x) &&
      backwardFacingPackageTerminals({
        ...this.routingInput,
        connections: this.routingInput.connections.filter((c) =>
          busNames.has(c.name),
        ),
      }) &&
      this.routingInput.connections.every(
        (c) =>
          c.pointsToConnect.length === 2 &&
          c.pointsToConnect.every((p) =>
            isUnroutedComponentPad(this.routingInput, c, p),
          ),
      )
    ) {
      this.backwardPackages = routeBackwardPackageBuses(
        this.routingInput,
        laneInput,
        terminalLayers,
        this.childOptions(),
      )
      return
    }
    // Retain staged routing for pairs outside the matched buses. Otherwise,
    // ordinary controls can negotiate space alongside the matched lanes.
    const hasStandalonePair = (laneInput.differentialPairs ?? []).some((pair) =>
      pair.connectionNames.every((name) => !busNames.has(name)),
    )
    const joint =
      (this.options.smoothTuning &&
        this.options.denseSearch &&
        !hasStandalonePair &&
        (hasMaxBusLength || hasMinBusLength || hasBusLengthSkew)) ||
      (!multilayerBus &&
        (this.attempt > 0 || Math.abs(direction.x) > Math.abs(direction.y)) &&
        backwardFacingPackageTerminals({
          ...this.routingInput,
          connections: this.routingInput.connections.filter((c) =>
            busNames.has(c.name),
          ),
        }))
    if (matching.length && remaining.length && !joint) {
      this.remainingInput = {
        ...laneInput,
        connections: remaining,
        buses: [],
        differentialPairs: (laneInput.differentialPairs ?? []).filter((p) =>
          p.connectionNames.every((n) => !constrained.has(n)),
        ),
      }
      if (deferStandalonePairs) {
        const standaloneNames = new Set(
          this.remainingInput.differentialPairs?.flatMap(
            (p) => p.connectionNames,
          ),
        )
        const standalone = remaining.filter((c) => standaloneNames.has(c.name))
        const controls = remaining.filter((c) => !standaloneNames.has(c.name))
        if (standalone.length && controls.length) {
          this.followingInput = {
            ...this.remainingInput,
            connections: controls,
            differentialPairs: [],
          }
          this.remainingInput = {
            ...this.remainingInput,
            connections: standalone,
          }
        }
      }
      this.child = new BusLanesSolver(
        {
          ...laneInput,
          connections: matching,
          differentialPairs: (laneInput.differentialPairs ?? []).filter((p) =>
            p.connectionNames.every((n) => constrained.has(n)),
          ),
        },
        this.childOptions(true),
        terminalLayers,
      )
    } else if (
      laneInput.differentialPairs?.some(
        (pair) => pair.maxUncoupledLength !== undefined,
      )
    ) {
      this.initialPairResite = resiteUncoupledPairDogbones({
        nativeInput: this.routingInput,
        laneInput,
        escapes: this.escapes,
        dogboneOptions,
      })
      this.initialPairResiteContext = { laneInput, terminalLayers }
      return
    } else
      this.child = new BusLanesSolver(
        laneInput,
        this.childOptions(),
        terminalLayers,
      )
    this.child.MAX_ITERATIONS = getProvisionalCarrierSearchIterations({
      input: laneInput,
      availableIterations: this.child.MAX_ITERATIONS,
      canNegotiateGeneratedSites: this.canNegotiateGeneratedSites,
    })
  }
  _step() {
    if (this.plannedTraces) {
      this.acceptedTraces = this.plannedTraces
      this.plannedTraces = undefined
      this.stats = { ...this.stats, reusedPlannedRoute: true }
      this.finishAccepted(false)
      return
    }
    if (this.nextRequestPlanning) {
      // The accepted route stands whatever planning finds, deadline included.
      if (this.nextRequestPlanning.next().done) this.finishSolved()
      return
    }
    if (performance.now() >= this.routingDeadline) {
      this.nativeSingleCarrier?.return(null)
      this.nativeSingleCarrier = undefined
      this.failed = true
      this.error = "Routing exceeded its elapsed-time budget"
      this.failureCode = "routing_timeout"
      this.phase = "failed"
      return
    }
    if (this.nativeSingleCarrier) {
      try {
        const result = this.nativeSingleCarrier.next()
        if (result.done) {
          this.nativeSingleCarrier = undefined
          if (!result.value)
            throw Error("Native carrier matching exhausted its routing plans")
          this.acceptedTraces = structuredClone(result.value)
          this.finishAccepted(false)
        }
      } catch (error) {
        this.nativeSingleCarrier?.return(null)
        this.nativeSingleCarrier = undefined
        this.failed = true
        this.error = String(error)
        this.failureCode = this.nativeGroupsActive
          ? "native_group_matching_failed"
          : "native_single_carrier_matching_failed"
        if (
          this.routingInput.connections.some(
            (connection) => connection.pointsToConnect.length > 2,
          )
        )
          this.failureCode = "multi_terminal_routing_failed"
        this.phase = "failed"
      }
      return
    }
    if (this.connectivitySolver) {
      const solver = this.connectivitySolver
      solver.step()
      this.stats = { ...solver.stats, goal: "connectivity" }
      this.phase = solver.solved
        ? "complete"
        : solver.failed
          ? "failed"
          : "connectivity_route"
      this.failed = solver.failed
      this.error = solver.error
      if (solver.solved) {
        this.traces = structuredClone(solver.traces)
        this.solved = true
      }
      return
    }
    try {
      if (this.surfaceFinishing) {
        const state = this.surfaceFinishing.next()
        this.phase = "finish_native_surface_carriers"
        this.stats = { ...this.stats, routingStage: "native_surface_geometry" }
        if (!state.done) return
        this.surfaceFinishing = undefined
        if (!state.value)
          throw Error(
            "Generated native surface approaches could not satisfy full-path geometry and matching",
          )
        this.escapes = state.value.escapes
        this.acceptGeneratedTraces(state.value.traces)
        return
      }
      if (this.envelopeOptimization) {
        const step = this.envelopeOptimization.next()
        if (step.done) this.finishAccepted(false)
        return
      }
      if (this.siteRematch) {
        const step = this.siteRematch.next()
        this.phase = "resolve_control_sites"
        this.stats = { ...this.stats, routingStage: "control_sites" }
        if (!step.done) return
        this.escapes = step.value.escapes
        this.child = new BusLanesSolver(
          {
            ...this.remainingInput!,
            connections: step.value.connections,
            traces: [
              ...(this.routingInput.traces ?? []),
              ...this.escapes,
              ...this.completedLanes,
            ],
          },
          this.childOptions(),
          this.terminalLayers,
        )
        this.remainingInput = undefined
        this.siteRematch = undefined
        return
      }
      if (this.initialPairResite) {
        const step = this.initialPairResite.next()
        this.phase = "resite_pair_dogbones"
        if (!step.done) return
        this.initialPairResite = undefined
        const { laneInput, terminalLayers } = this.initialPairResiteContext!
        this.initialPairResiteContext = undefined
        this.escapes = step.value.escapes
        const input = {
          ...laneInput,
          connections: step.value.connections,
          traces: [...(this.routingInput.traces ?? []), ...this.escapes],
        }
        this.child = new BusLanesSolver(
          input,
          this.childOptions(),
          terminalLayers,
        )
        this.child.MAX_ITERATIONS = getProvisionalCarrierSearchIterations({
          input,
          availableIterations: this.child.MAX_ITERATIONS,
          canNegotiateGeneratedSites: this.canNegotiateGeneratedSites,
        })
        return
      }
      if (!this.child && !this.backwardPackages && !this.sharedPackages) {
        this.prepare()
        if (this.initialPairResite) return
      }
      if (this.sharedPackages) {
        this.phase = "route_shared_layers"
        const state = this.sharedPackages.next()
        if (!state.done) return
        this.sharedPackages = undefined
        if (!state.value) throw Error("Shared-layer bus routing exhausted")
        this.escapes = state.value.escapes
        this.child = BusLanesSolver.forValidation(
          state.value.input,
          state.value.traces,
          this.childOptions(),
        )
      }
      if (this.backwardPackages) {
        this.phase = "route_backward_packages"
        const step = this.backwardPackages.next()
        if (!step.done) return
        this.backwardPackages = undefined
        if (!step.value) throw Error("Backward package bus routing failed")
        this.escapes = step.value.escapes
        this.child = BusLanesSolver.forRefinement(
          step.value.input,
          step.value.traces,
          this.childOptions(),
        )
      }
      this.child!.step()
      if (this.child!.failed && this.canNegotiateGeneratedSites) {
        this.canNegotiateGeneratedSites = false
        this.surfaceFinishing = routeGeneratedSignalSites({
          input: this.routingInput,
          options: this.childOptions(),
          maxSteps: Math.max(1, this.MAX_ITERATIONS - this.iterations),
        })
        return
      }
      this.phase = `lanes_${this.child!.phase}`
      this.stats = {
        ...this.child!.stats,
        carrierStrategy: this.carrierStrategy.name,
        carrierStrategyStartedAtIteration:
          this.carrierStrategy.startedAtIteration,
        ...(this.carrierStrategy.name === "native_fallback"
          ? { carrierStrategyReason: this.carrierStrategy.reason }
          : {}),
        layerAttempt: this.attempt,
        dogbones: this.escapes.length,
        routingStage: this.completedLanes.length
          ? "remaining_signals"
          : this.remainingInput
            ? "matched_buses"
            : "all_signals",
      }
      this.progress = this.child!.progress
      if (this.child!.failed)
        throw Error(this.child!.error ?? "Bus lanes failed")
      if (this.child!.solved && !this.remainingInput && this.followingInput) {
        this.remainingInput = this.followingInput
        this.followingInput = undefined
      }
      if (this.child!.solved && this.remainingInput) {
        this.completedLanes.push(...this.child!.traces)
        this.siteRematch = rematchTrappedSignalDogbones(
          this.routingInput,
          this.remainingInput,
          this.completedLanes,
          this.escapes,
          this.terminalLayers,
        )
        return
      }
      if (this.child!.solved) {
        const lanes = [...this.completedLanes, ...this.child!.traces]
        let refined = lanes
        if (
          this.options.smoothTuning &&
          this.routingInput.differentialPairs?.length
        ) {
          this.packageCoupling ??= this.finishPackageCoupling(
            {
              ...this.routingInput,
              traces: [...(this.routingInput.traces ?? []), ...this.escapes],
              connections: this.routingInput.connections.map((c) => {
                const lane = lanes.find((t) => t.connection_name === c.name)!
                return {
                  ...c,
                  pointsToConnect: [
                    lane.route[0],
                    lane.route.at(-1)!,
                  ] as typeof c.pointsToConnect,
                }
              }),
            },
            lanes,
          )
          const step = this.packageCoupling.next()
          if (!step.done) {
            this.phase = "extend_package_coupling"
            return
          }
          refined = step.value
          this.packageCoupling = undefined
        }
        if (this.options.smoothTuning)
          refined = simplifyMatchedTraces(
            {
              ...this.routingInput,
              traces: [...(this.routingInput.traces ?? []), ...this.escapes],
              connections: this.routingInput.connections.map((c) => {
                const t = refined.find((t) => t.connection_name === c.name)!
                return {
                  ...c,
                  pointsToConnect: [
                    t.route[0],
                    t.route.at(-1)!,
                  ] as typeof c.pointsToConnect,
                }
              }),
            },
            refined,
          )
        if (
          this.options.smoothTuning &&
          (this.routingInput.allowedLayers?.length ??
            this.routingInput.layerCount) === 2
        )
          refined = compactUnconstrainedLanes(
            {
              ...this.routingInput,
              traces: [...(this.routingInput.traces ?? []), ...this.escapes],
              connections: this.routingInput.connections.map((c) => {
                const t = refined.find((t) => t.connection_name === c.name)!
                return {
                  ...c,
                  pointsToConnect: [
                    t.route[0],
                    t.route.at(-1)!,
                  ] as typeof c.pointsToConnect,
                }
              }),
            },
            refined,
          )
        this.traces = refined.map((lane) => {
          const signalLayer = lane.route.find(
            (p) => p.route_type === "wire",
          )!.layer
          const escapes = this.escapes
            .filter((t) => t.connection_name === lane.connection_name)
            .map((trace) => retargetGeneratedEscape(trace, signalLayer))
          return joinSignalEscapes(lane, escapes)
        })
        if (
          this.traces.some(
            (trace) =>
              !joinedSignalGeometryIsValid({
                input: this.routingInput,
                trace,
                smoothTuning: this.options.smoothTuning,
              }),
          )
        ) {
          this.surfaceFinishing = finishGeneratedSurfaceCarriers({
            input: this.routingInput,
            carriers: refined,
            escapes: this.escapes,
            options: this.childOptions(),
            maxSteps: Math.max(1, this.MAX_ITERATIONS - this.iterations),
          })
          return
        }
        this.acceptGeneratedTraces(this.traces)
      }
    } catch (error) {
      if (this.acceptedTraces) {
        this.stats = { ...this.stats, optimizationError: String(error) }
        this.finishAccepted(true)
        return
      }
      this.sharedPackages?.return(null)
      this.sharedPackages = undefined
      this.backwardPackages?.return(null)
      this.backwardPackages = undefined
      this.packageCoupling?.return([])
      this.packageCoupling = undefined
      this.surfaceFinishing?.return(null)
      this.surfaceFinishing = undefined
      this.siteRematch?.return({ connections: [], escapes: [] })
      this.siteRematch = undefined
      this.initialPairResite?.return({ connections: [], escapes: [] })
      this.initialPairResite = undefined
      this.attempt++
      if (
        this.options.fanout !== "none" &&
        this.attempt < this.routingInput.layerCount
      ) {
        this.child = undefined
        this.escapes = []
        this.completedLanes = []
        this.remainingInput = undefined
        this.followingInput = undefined
        this.phase = "retry_layers"
        return
      }
      if (
        this.child?.failed &&
        [
          "no_planar_route",
          "coupled_routing_failed",
          "search_budget_exhausted",
        ].includes(this.child.failureCode ?? "") &&
        this.retryWithNativeCarriers(this.child.failureCode!)
      )
        return
      this.failureCode = this.child?.failureCode ?? "local_dogbone_failed"
      this.error = error instanceof Error ? error.message : String(error)
      this.failed = true
      this.phase = "failed"
      this.traces = []
    }
  }
  private acceptGeneratedTraces(traces: Trace[]): void {
    if (
      traces.some(
        (trace) =>
          !joinedSignalGeometryIsValid({
            input: this.routingInput,
            trace,
            smoothTuning: this.options.smoothTuning,
          }),
      )
    )
      throw Error("Generated pad-to-pad signal geometry is invalid")
    if (
      [
        ...busLengthReports(this.routingInput, traces),
        ...pairLengthReports(this.routingInput, traces),
      ].some(
        (bus) =>
          !bus.withinLengthLimit ||
          !bus.aboveMinimumLength ||
          (bus.toleranceMm !== null && !bus.matched),
      )
    )
      throw Error("Final full-copper bus length violation")
    this.traces = traces
    this.acceptedTraces = structuredClone(traces)
    this.phase = "optimize_envelope"
    this.envelopeOptimization = this.optimizeEnvelope()
  }
  visualize() {
    return (
      this.connectivitySolver?.visualize() ??
      this.child?.visualize() ?? { points: [], lines: [] }
    )
  }
}
