import type {
  GenericLocalAutorouter,
  AutorouterEvent,
  AutorouterCompleteEvent,
  AutorouterErrorEvent,
  AutorouterProgressEvent,
} from "../GenericLocalAutorouter"
import type { SimpleRouteJson, SimplifiedPcbTrace } from "../SimpleRouteJson"

interface SharedPlan {
  steps: Generator<string, SimplifiedPcbTrace[][]>
  outputs?: SimplifiedPcbTrace[][]
}

export class SharedPlaneAutorouter implements GenericLocalAutorouter {
  isRouting = false
  private listeners: Array<{
    event: AutorouterEvent["type"]
    callback: (event: AutorouterEvent) => void
  }> = []
  constructor(
    public input: SimpleRouteJson,
    private phase: { session: SharedPlan; index: number; planeStage: boolean },
  ) {}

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
  ): void {
    this.listeners.push({
      event,
      callback: callback as (event: AutorouterEvent) => void,
    })
  }

  private emit(event: AutorouterEvent): void {
    for (const listener of this.listeners)
      if (listener.event === event.type) listener.callback(event)
  }

  private advance(): string {
    const { session } = this.phase
    if (session.outputs) return "Complete"
    const step = session.steps.next()
    if (!step.done) return step.value
    session.outputs = step.value
    return "Complete"
  }

  private results(): SimplifiedPcbTrace[] {
    const traces = this.phase.session.outputs![this.phase.index]
    const requested = new Set(this.input.connections.map((c) => c.name))
    for (const trace of traces) {
      if (!trace.connection_name || !requested.has(trace.connection_name)) {
        throw Error("Shared plane plan changed phase ownership")
      }
    }
    return traces
  }

  getOutputSimpleRouteJson(): SimpleRouteJson | undefined {
    if (!this.phase.planeStage) return
    return { ...this.input, connections: [], traces: this.results() }
  }

  start(): void {
    if (this.isRouting) return
    this.isRouting = true
    let steps = 0
    const tick = (): void => {
      if (!this.isRouting) return
      try {
        const deadline = performance.now() + 40
        let phase: string
        do {
          phase = this.advance()
          steps++
        } while (!this.phase.session.outputs && performance.now() < deadline)
        if (this.phase.session.outputs) {
          this.isRouting = false
          this.emit({ type: "complete", traces: this.results() })
          return
        }
        this.emit({ type: "progress", steps, phase, progress: 0 })
        if (typeof setImmediate === "function") setImmediate(tick)
        else setTimeout(tick, 0)
      } catch (error) {
        this.isRouting = false
        this.emit({
          type: "error",
          error: error instanceof Error ? error : Error(String(error)),
        })
      }
    }
    tick()
  }

  stop(): void {
    this.isRouting = false
  }

  solveSync(): SimplifiedPcbTrace[] {
    while (!this.phase.session.outputs) this.advance()
    return this.results()
  }
}
