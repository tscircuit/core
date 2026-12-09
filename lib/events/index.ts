import type { FanoutTracePath } from "@tscircuit/props"
import type { RenderPhase } from "lib/components/base-components/Renderable"
import type { SOLVERS } from "lib/solvers"
import type { SimpleRouteJson } from "lib/utils/autorouting/SimpleRouteJson"

export type RootCircuitEventName =
  | "asyncEffect:start"
  | "asyncEffect:end"
  | "renderable:renderLifecycle:anyEvent"
  | `renderable:renderLifecycle:${RenderPhase}:start`
  | `renderable:renderLifecycle:${RenderPhase}:end`
  | `board:renderPhaseStarted`
  | "external:evalError" // TODO remove
  | "autorouting:start"
  | "autorouting:end"
  | "autorouting:error"
  | "autorouting:progress"
  | "packing:start"
  | "packing:end"
  | "packing:error"
  | "solver:started"
  | "solver:ended"
  | "renderComplete"
  | "debug:logOutput"

export type AutoroutingCacheStatus = "disabled" | "hit" | "miss"

export type AutoroutingCacheDisabledReason =
  | "custom_algorithm"
  | "strategy_not_cacheable"
  | "no_cache_engine"

export interface AutoroutingExecutionMetadata {
  /** Declared routing phase index; null identifies the default/unassigned phase. */
  routingPhaseIndex?: number | null
  /** Zero-based execution order after expanding phases into routing stages. */
  _actualRoutingPhaseOrderIndex?: number
  phaseOrdinal?: number
  phaseCount?: number
  connectionCount?: number
  obstacleCount?: number
  previousTraceCount?: number
  isReroutePhase?: boolean
  autorouterName?: string
  autorouterVersion?: string
  solverName?: string
  effort?: number
  cacheStatus?: AutoroutingCacheStatus
  cacheKey?: string
  cacheDisabledReason?: AutoroutingCacheDisabledReason
}

export interface AutoroutingStartEvent extends AutoroutingExecutionMetadata {
  type: "autorouting:start"
  subcircuit_id: string
  componentDisplayName: string
  phaseName?: string
  phaseStageIndex?: number
  phaseStageCount?: number
  simpleRouteJson: SimpleRouteJson
}

/** Hypergraph route search iterations. */
export type Iterations = number

/**
 * Which connections were hardest to route in one stage, mirrored from the
 * autorouter: each pair's solo search iterations, highest first.
 */
export interface AutorouterComputeCostSummary {
  readonly metric: "hypergraph_route_search_iterations"
  /** Every pair that was measured, including those cut from topPairs. */
  readonly measuredPairCount: number
  /** The most expensive pairs, highest first; at most 25. */
  readonly topPairs: readonly {
    readonly connectionName: string
    readonly rootConnectionNames: readonly string[]
    readonly pcbPortIds: readonly [string | null, string | null]
    readonly iterations: Iterations
  }[]
}

export interface AutoroutingErrorEvent extends AutoroutingExecutionMetadata {
  type: "autorouting:error"
  subcircuit_id: string
  componentDisplayName: string
  phaseName?: string
  phaseStageIndex?: number
  phaseStageCount?: number
  error?: { message: string; stack?: string }
  simpleRouteJson?: SimpleRouteJson
  debugGraphics?: any
  computeCostSummary?: AutorouterComputeCostSummary
}

export interface AutoroutingProgressEvent extends AutoroutingExecutionMetadata {
  type: "autorouting:progress"
  subcircuit_id: string
  componentDisplayName: string
  phaseName?: string
  phaseStageIndex?: number
  phaseStageCount?: number
  progress: number
  iterationsPerSecond?: number
  debugGraphics?: any
  computeCostSummary?: AutorouterComputeCostSummary
}

export interface AutoroutingEndEvent extends AutoroutingExecutionMetadata {
  /**
   * Replayable copper for this stage only, in its enclosing group's local PCB
   * frame (mm, +X right, +Y up, +Z above; right-handed points). Physical layers
   * are unchanged. Pass to pcbTracePaths with the same phase options/placement.
   * Omitted when the saved-path API cannot represent the result; never partial.
   */
  pcbTracePaths?: FanoutTracePath[]
  /** Why this stage could not be represented by pcbTracePaths. */
  pcbTracePathsUnavailableReason?: string
  /** Replacements for earlier stages, saved using their original ports. */
  updatedPhasePaths?: Pick<
    AutoroutingEndEvent,
    | "routingPhaseIndex"
    | "_actualRoutingPhaseOrderIndex"
    | "phaseStageIndex"
    | "pcbTracePaths"
    | "pcbTracePathsUnavailableReason"
  >[]
  type: "autorouting:end"
  subcircuit_id: string
  componentDisplayName: string
  phaseName?: string
  phaseStageIndex?: number
  phaseStageCount?: number
  simpleRouteJson: SimpleRouteJson
  computeCostSummary?: AutorouterComputeCostSummary
}

export interface PackingStartEvent {
  type: "packing:start"
  subcircuit_id: string | null
  componentDisplayName: string
}

export interface PackingEndEvent {
  type: "packing:end"
  subcircuit_id: string | null
  componentDisplayName: string
}

export interface PackingErrorEvent {
  type: "packing:error"
  subcircuit_id: string | null
  componentDisplayName: string
  error?: { message: string }
}

export interface SolverStartedEvent {
  type: "solver:started"
  solverName: keyof typeof SOLVERS
  solverParams: any
  /** Full constructor tuple for deterministic solver reproduction. */
  solverConstructorArgs: readonly unknown[]
  componentName: string
}

export interface SolverEndedEvent {
  type: "solver:ended"
  solverName: keyof typeof SOLVERS
  componentName: string
  solved: boolean
  failed: boolean
  iterations: number
  error: string | null
}

export interface DebugLogOutputEvent {
  type: "debug:logOutput"
  name: string
  content: any
}
