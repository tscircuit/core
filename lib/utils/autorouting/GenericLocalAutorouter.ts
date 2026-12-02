import type { PlannedRoute } from "@tscircuit/bus-lanes-solver"
import type { GraphicsObject } from "graphics-debug"
import type { AutorouterComputeCostSummary } from "lib/events"
import type { SimpleRouteJson, SimplifiedPcbTrace } from "./SimpleRouteJson"

export type AutorouterCompleteEvent = {
  type: "complete"
  traces: SimplifiedPcbTrace[]
  /** A route this router planned for the next routing request. Core hands it
   * to that request as `plannedRoute`. */
  nextRequestPlannedRoute?: PlannedRoute
}

export type AutorouterErrorEvent = {
  type: "error"
  error: Error
}

export type AutorouterProgressEvent = {
  type: "progress"
  steps: number
  progress: number
  phase?: string
  iterationsPerSecond?: number
  debugGraphics?: GraphicsObject
  computeCostSummary?: AutorouterComputeCostSummary
}

export type AutorouterEvent =
  | AutorouterCompleteEvent
  | AutorouterErrorEvent
  | AutorouterProgressEvent

export interface GenericLocalAutorouter {
  input: SimpleRouteJson
  isRouting: boolean

  start(): void
  stop(): void

  on(event: "complete", callback: (ev: AutorouterCompleteEvent) => void): void
  on(event: "error", callback: (ev: AutorouterErrorEvent) => void): void
  on(event: "progress", callback: (ev: AutorouterProgressEvent) => void): void

  solveSync(): SimplifiedPcbTrace[]

  getComputeCostSummary?(): AutorouterComputeCostSummary | undefined

  /**
   * Return a transformed routing problem for a subsequent autorouting phase.
   * Autorouters that only produce final traces can omit this method.
   */
  getOutputSimpleRouteJson?(): SimpleRouteJson | undefined

  /**
   * Get the mapping of obstacle IDs to root connection names that were
   * connected via off-board paths (e.g., interconnects).
   * Returns empty object if not supported by the autorouter.
   */
  getConnectedOffboardObstacles?(): Record<string, string>
}
