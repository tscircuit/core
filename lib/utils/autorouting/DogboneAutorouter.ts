import { DogboneFanoutSolver } from "./DogboneFanoutSolver"
import type {
  AutorouterCompleteEvent,
  AutorouterErrorEvent,
  AutorouterEvent,
  AutorouterProgressEvent,
  GenericLocalAutorouter,
} from "./GenericLocalAutorouter"
import type { SimpleRouteJson, SimplifiedPcbTrace } from "./SimpleRouteJson"
import type {
  DogboneFanoutSolverInput,
  DogboneSolverCallbacks,
} from "./dogbone-fanout-helpers"

/** Runs local dogbone steps asynchronously during PCB routing. Coordinates
 * are right-handed board-world points in mm (+X right, +Y up, +Z above). */
export class DogboneAutorouter implements GenericLocalAutorouter {
  get input(): SimpleRouteJson {
    return this.params.input as SimpleRouteJson
  }
  isRouting = false
  private solver: DogboneFanoutSolver
  private timer?: ReturnType<typeof setTimeout>
  private listeners: Array<{
    event: AutorouterEvent["type"]
    callback: (event: AutorouterEvent) => void
  }> = []

  constructor(
    public params: DogboneFanoutSolverInput,
    private callbacks: DogboneSolverCallbacks = {},
  ) {
    this.solver = new DogboneFanoutSolver(params)
  }

  private finishSolver() {
    this.callbacks.onSolverEnded?.({
      solverName: "DogboneFanoutSolver",
      solved: this.solver.solved,
      failed: this.solver.failed,
      iterations: this.solver.iterations,
      error: this.solver.error,
    })
  }

  private getTraces(): SimplifiedPcbTrace[] {
    const connections = this.input.connections
    return this.solver.getOutput().map((trace) => {
      const matchingConnections = connections.filter((connection) =>
        connection.pointsToConnect.some(
          (point) =>
            point.pcb_port_id && trace.connectsTo?.includes(point.pcb_port_id),
        ),
      )
      const primaryConnection =
        matchingConnections.find((conn) => Boolean(conn.routingPcbGroupId)) ??
        matchingConnections[0]
      if (!primaryConnection)
        throw new Error("Dogbone fanout lost its source connection")
      return {
        ...trace,
        connection_name: primaryConnection.name,
        source_trace_id: primaryConnection.source_trace_id,
        connectsTo: [
          ...new Set([
            ...(trace.connectsTo ?? []),
            ...(primaryConnection.routingPcbGroupId
              ? primaryConnection.pointsToConnect.flatMap((point) =>
                  !point.pcb_port_id && point.pointId ? [point.pointId] : [],
                )
              : [`${trace.pcb_trace_id}_exit`]),
          ]),
        ],
      }
    })
  }

  getOutputSimpleRouteJson(): SimpleRouteJson {
    const traces = this.getTraces()
    return {
      ...this.input,
      traces,
      connections: this.input.connections.map((connection) => {
        if (connection.routingPcbGroupId) {
          const trace = traces.find(
            (candidate) => candidate.connection_name === connection.name,
          )
          if (!trace) return connection
          const exit = trace.route.at(-1)!
          if (exit.route_type !== "wire")
            throw new Error("Dogbone fanout lost its exit")
          return {
            ...connection,
            pointsToConnect: connection.pointsToConnect.map((point) => {
              if (point.pcb_port_id) return point
              return { ...point, x: exit.x, y: exit.y, layer: exit.layer }
            }),
          }
        }

        return {
          ...connection,
          pointsToConnect: connection.pointsToConnect.map((point) => {
            if (!point.pcb_port_id) return point
            const trace = traces.find((candidate) =>
              candidate.connectsTo?.includes(point.pcb_port_id!),
            )
            if (!trace) return point
            const exit = trace.route.at(-1)!
            if (exit.route_type !== "wire")
              throw new Error("Dogbone fanout lost its exit")
            const { pcb_port_id: _port, ...handoff } = point
            return {
              ...handoff,
              pointId: `${trace.pcb_trace_id}_exit`,
              x: exit.x,
              y: exit.y,
              layer: exit.layer,
            }
          }),
        }
      }),
    }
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

  start() {
    if (this.isRouting) return
    this.isRouting = true
    this.callbacks.onSolverStarted?.({
      solverName: "DogboneFanoutSolver",
      solverParams: this.params,
      solverConstructorArgs: this.solver.getConstructorParams(),
    })
    const tick = () => {
      if (!this.isRouting) return
      try {
        for (
          let i = 0;
          i < 16 && !this.solver.solved && !this.solver.failed;
          i++
        )
          this.solver.step()
        this.emit({
          type: "progress",
          steps: this.solver.iterations,
          progress: this.solver.progress,
          phase: this.solver.phase,
          debugGraphics: this.solver.visualize(),
        })
        if (!this.isRouting) return
        if (this.solver.failed) {
          this.finishSolver()
          this.isRouting = false
          this.emit({
            type: "error",
            error: new Error(this.solver.error ?? "Dogbone routing failed"),
          })
          return
        }
        if (this.solver.solved) {
          this.finishSolver()
          this.isRouting = false
          this.emit({ type: "complete", traces: this.getTraces() })
          return
        }
        this.timer = setTimeout(tick, 0)
      } catch (error) {
        this.isRouting = false
        this.emit({
          type: "error",
          error: error instanceof Error ? error : new Error(String(error)),
        })
      }
    }
    this.timer = setTimeout(tick, 0)
  }

  stop() {
    this.isRouting = false
    if (this.timer) clearTimeout(this.timer)
  }

  solveSync(): SimplifiedPcbTrace[] {
    this.solver.solve()
    if (this.solver.failed)
      throw new Error(this.solver.error ?? "Dogbone routing failed")
    return this.getTraces()
  }
}
