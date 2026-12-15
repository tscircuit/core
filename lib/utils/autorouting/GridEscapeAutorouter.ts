import {
  GridEscapeSolver,
  type GridEscapeSolverOptions,
} from "@tscircuit/fanout-solver"
import type {
  AutorouterCompleteEvent,
  AutorouterErrorEvent,
  AutorouterEvent,
  AutorouterProgressEvent,
  GenericLocalAutorouter,
} from "./GenericLocalAutorouter"
import type { SimpleRouteJson, SimplifiedPcbTrace } from "./SimpleRouteJson"

type GridEscapeSolverInput = ConstructorParameters<typeof GridEscapeSolver>[0]

export interface GridEscapeAutorouterOptions {
  /** Layers the escapes may run on; the solver's default when omitted. */
  fanoutRoutingLayers?: string[]
  onSolverStarted?: (details: {
    solverName: "GridEscapeSolver"
    solverParams: GridEscapeSolverInput
    solverConstructorArgs: [GridEscapeSolverInput, GridEscapeSolverOptions]
  }) => void
}

/**
 * Adapter for the grid escape solver. Preserves board coordinates (mm, +X
 * right, +Y up). Its traces are the escapes. What it did not finish (a
 * signal it planned only in part, a supply pad joined to a via of its net,
 * a connection between other parts) stays in the connections handed to the
 * next stage through `getOutputSimpleRouteJson`. A supply pad nothing can
 * serve fails the solve.
 */
export class GridEscapeAutorouter implements GenericLocalAutorouter {
  isRouting = false
  private readonly solver: GridEscapeSolver
  private cancelScheduledTick?: () => void
  private listeners: Array<{
    event: AutorouterEvent["type"]
    callback: (event: AutorouterEvent) => void
  }> = []

  constructor(
    public readonly input: SimpleRouteJson,
    options: GridEscapeAutorouterOptions = {},
  ) {
    const solverOptions: GridEscapeSolverOptions = {
      escapeLayers: options.fanoutRoutingLayers,
      buses: input.buses,
    }
    this.solver = new GridEscapeSolver(
      // Core's route type allows a trace without a connection name and
      // points on several layers; the solver's type does not.
      input as unknown as GridEscapeSolverInput,
      solverOptions,
    )
    const solverConstructorArgs = this.solver.getConstructorParams()
    options.onSolverStarted?.({
      solverName: "GridEscapeSolver",
      solverParams: solverConstructorArgs[0],
      solverConstructorArgs,
    })
  }

  on(
    event: "complete",
    callback: (event: AutorouterCompleteEvent) => void,
  ): void
  on(event: "error", callback: (event: AutorouterErrorEvent) => void): void
  on(
    event: "progress",
    callback: (event: AutorouterProgressEvent) => void,
  ): void
  on(
    event: AutorouterEvent["type"],
    callback:
      | ((event: AutorouterCompleteEvent) => void)
      | ((event: AutorouterErrorEvent) => void)
      | ((event: AutorouterProgressEvent) => void),
  ) {
    this.listeners.push({
      event,
      callback: callback as (event: AutorouterEvent) => void,
    })
  }

  private emit(event: AutorouterEvent) {
    for (const listener of this.listeners)
      if (listener.event === event.type) listener.callback(event)
  }

  private getTraces(): SimplifiedPcbTrace[] {
    return this.solver.getOutput().fanoutTraces
  }

  private getError(): Error {
    return new Error(this.solver.error ?? "Grid escape failed")
  }

  start() {
    if (this.isRouting) return
    this.isRouting = true
    const tick = () => {
      if (!this.isRouting) return
      try {
        // A step is a whole negotiation round, so each tick takes one.
        this.solver.step()
        if (this.solver.failed) {
          this.isRouting = false
          this.emit({ type: "error", error: this.getError() })
          return
        }
        if (this.solver.solved) {
          this.emit({
            type: "progress",
            steps: this.solver.iterations,
            progress: 1,
            phase: "grid_escape",
            debugGraphics: this.solver.visualize(),
          })
          this.isRouting = false
          this.emit({ type: "complete", traces: this.getTraces() })
          return
        }
        this.emit({
          type: "progress",
          steps: this.solver.iterations,
          progress: this.solver.progress,
          phase: "grid_escape",
        })
        this.scheduleTick(tick)
      } catch (error) {
        this.isRouting = false
        this.emit({
          type: "error",
          error: error instanceof Error ? error : new Error(String(error)),
        })
      }
    }
    this.scheduleTick(tick)
  }

  private scheduleTick(tick: () => void) {
    // Node/Bun can yield to I/O without imposing the timer's minimum delay.
    if (typeof globalThis.setImmediate === "function") {
      const timer = globalThis.setImmediate(tick)
      this.cancelScheduledTick = () => globalThis.clearImmediate(timer)
    } else {
      const timer = setTimeout(tick, 0)
      this.cancelScheduledTick = () => clearTimeout(timer)
    }
  }

  stop() {
    this.isRouting = false
    this.cancelScheduledTick?.()
  }

  solveSync(): SimplifiedPcbTrace[] {
    this.solver.solve()
    if (this.solver.failed) throw this.getError()
    return this.getTraces()
  }

  getOutputSimpleRouteJson(): SimpleRouteJson | undefined {
    if (!this.solver.solved) return undefined
    // The solver's route type is from another package and is not
    // assignable to Core's, though its fields are a narrower form of them.
    return this.solver.getOutput().simpleRouteJson as unknown as SimpleRouteJson
  }
}
