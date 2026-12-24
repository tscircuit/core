import {
  DogboneAutorouter,
  type DogboneFanoutSolverInput,
  type DogboneSolverCallbacks,
} from "@tscircuit/dogbone-solver"
import type { GraphicsObject } from "graphics-debug"
import type {
  AutorouterCompleteEvent,
  AutorouterErrorEvent,
  AutorouterEvent,
  AutorouterProgressEvent,
  GenericLocalAutorouter,
} from "./GenericLocalAutorouter"
import type { PcbComponentTransform } from "./get-pcb-component-transforms-by-id"
import type {
  Obstacle,
  SimpleRouteBounds,
  SimpleRouteConnection,
  SimpleRouteJson,
  SimplifiedPcbTrace,
} from "./SimpleRouteJson"

interface Point2D {
  x: number
  y: number
}

interface RotationGroup {
  connections: SimpleRouteConnection[]
  pivot: Point2D
  rotationDegrees: number
}

const ANGLE_EPSILON = 1e-6
const COORD_EPSILON = 1e-6

const positiveModulo = (value: number, modulus: number): number =>
  ((value % modulus) + modulus) % modulus

const isMultipleOfAngle = (degrees: number, step: number): boolean => {
  const remainder = positiveModulo(degrees, step)
  return (
    remainder <= ANGLE_EPSILON || Math.abs(remainder - step) <= ANGLE_EPSILON
  )
}

const formatDegrees = (degrees: number): string =>
  Number.isInteger(degrees)
    ? String(degrees)
    : String(Number(degrees.toFixed(4)))

const rotatePoint = (
  point: Point2D,
  pivot: Point2D,
  ccwDegrees: number,
): Point2D => {
  if (Math.abs(ccwDegrees) <= ANGLE_EPSILON) {
    return { x: point.x, y: point.y }
  }
  const radians = (ccwDegrees * Math.PI) / 180
  const cos = Math.cos(radians)
  const sin = Math.sin(radians)
  const dx = point.x - pivot.x
  const dy = point.y - pivot.y
  return {
    x: pivot.x + dx * cos - dy * sin,
    y: pivot.y + dx * sin + dy * cos,
  }
}

const rotateBounds = (
  bounds: SimpleRouteBounds,
  pivot: Point2D,
  ccwDegrees: number,
): SimpleRouteBounds => {
  const corners = [
    rotatePoint({ x: bounds.minX, y: bounds.minY }, pivot, ccwDegrees),
    rotatePoint({ x: bounds.maxX, y: bounds.minY }, pivot, ccwDegrees),
    rotatePoint({ x: bounds.maxX, y: bounds.maxY }, pivot, ccwDegrees),
    rotatePoint({ x: bounds.minX, y: bounds.maxY }, pivot, ccwDegrees),
  ]
  return {
    minX: Math.min(...corners.map((corner) => corner.x)),
    maxX: Math.max(...corners.map((corner) => corner.x)),
    minY: Math.min(...corners.map((corner) => corner.y)),
    maxY: Math.max(...corners.map((corner) => corner.y)),
  }
}

const rotateObstacle = (
  obstacle: Obstacle,
  pivot: Point2D,
  ccwDegrees: number,
): Obstacle => {
  const center = rotatePoint(obstacle.center, pivot, ccwDegrees)
  const shape = (obstacle as Obstacle & { shape?: string }).shape
  if (shape === "circle") {
    return {
      ...obstacle,
      center,
    }
  }
  return {
    ...obstacle,
    center,
    ccwRotationDegrees: (obstacle.ccwRotationDegrees ?? 0) + ccwDegrees,
  }
}

const rotateTrace = (
  trace: SimplifiedPcbTrace,
  pivot: Point2D,
  ccwDegrees: number,
): SimplifiedPcbTrace => ({
  ...trace,
  route: trace.route.map((segment) => {
    if (segment.route_type === "wire" || segment.route_type === "via") {
      const rotated = rotatePoint(segment, pivot, ccwDegrees)
      return {
        ...segment,
        x: rotated.x,
        y: rotated.y,
      }
    }
    return {
      ...segment,
      start: rotatePoint(segment.start, pivot, ccwDegrees),
      end: rotatePoint(segment.end, pivot, ccwDegrees),
    }
  }),
})

const rotateSimpleRouteJson = (
  input: SimpleRouteJson,
  pivot: Point2D,
  ccwDegrees: number,
): SimpleRouteJson => {
  if (Math.abs(ccwDegrees) <= ANGLE_EPSILON) return input
  return {
    ...input,
    bounds: rotateBounds(input.bounds, pivot, ccwDegrees),
    ...(input.outline
      ? {
          outline: input.outline.map((point) =>
            rotatePoint(point, pivot, ccwDegrees),
          ),
        }
      : {}),
    obstacles: input.obstacles.map((obstacle) =>
      rotateObstacle(obstacle, pivot, ccwDegrees),
    ),
    connections: input.connections.map((connection) => ({
      ...connection,
      pointsToConnect: connection.pointsToConnect.map((point) => {
        const rotated = rotatePoint(point, pivot, ccwDegrees)
        return {
          ...point,
          x: rotated.x,
          y: rotated.y,
        }
      }),
    })),
    ...(input.traces
      ? {
          traces: input.traces.map((trace) =>
            rotateTrace(trace, pivot, ccwDegrees),
          ),
        }
      : {}),
  }
}

const rotateGraphics = (
  graphics: GraphicsObject | undefined,
  pivot: Point2D,
  ccwDegrees: number,
): GraphicsObject | undefined => {
  if (!graphics || Math.abs(ccwDegrees) <= ANGLE_EPSILON) return graphics
  return {
    ...graphics,
    ...(graphics.points
      ? {
          points: graphics.points.map((point) => ({
            ...point,
            ...rotatePoint(point, pivot, ccwDegrees),
          })),
        }
      : {}),
    ...(graphics.lines
      ? {
          lines: graphics.lines.map((line) => ({
            ...line,
            points: line.points.map((point) =>
              rotatePoint(point, pivot, ccwDegrees),
            ),
          })),
        }
      : {}),
    ...(graphics.circles
      ? {
          circles: graphics.circles.map((circle) => ({
            ...circle,
            center: rotatePoint(circle.center, pivot, ccwDegrees),
          })),
        }
      : {}),
    ...(graphics.rects
      ? {
          rects: graphics.rects.map((rect) => ({
            ...rect,
            center: rotatePoint(rect.center, pivot, ccwDegrees),
          })),
        }
      : {}),
  }
}

const findConnectionSourcePad = (
  connection: SimpleRouteConnection,
  obstacles: readonly Obstacle[],
): {
  point: SimpleRouteConnection["pointsToConnect"][number]
  pad: Obstacle
} | null => {
  for (const point of connection.pointsToConnect) {
    if (!point.pcb_port_id) continue
    const pad = obstacles.find(
      (obstacle) =>
        Boolean(obstacle.componentId) &&
        Math.hypot(obstacle.center.x - point.x, obstacle.center.y - point.y) <
          COORD_EPSILON,
    )
    if (pad) return { point, pad }
  }
  return null
}

/**
 * Wraps DogboneAutorouter so components rotated by odd multiples of 45° are
 * solved in their axis-aligned component frame and rotated back into board
 * coordinates, while rotations that cannot produce straight/45° escapes fail
 * with an explicit rotation diagnostic.
 */
export class RotatedDogboneAutorouter implements GenericLocalAutorouter {
  isRouting = false
  private timer?: ReturnType<typeof setTimeout>
  private activeInnerAutorouter?: DogboneAutorouter
  private solvedTraces?: SimplifiedPcbTrace[]
  private listeners: Array<{
    event: AutorouterEvent["type"]
    callback: (event: AutorouterEvent) => void
  }> = []

  constructor(
    private readonly params: {
      input: SimpleRouteJson
      fanoutRoutingLayers?: string[]
      componentTransformsById?: ReadonlyMap<string, PcbComponentTransform>
      componentNamesById?: ReadonlyMap<string, string>
    },
    private readonly callbacks: DogboneSolverCallbacks = {},
  ) {}

  get input(): SimpleRouteJson {
    return this.params.input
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
    for (const listener of this.listeners) {
      if (listener.event === event.type) listener.callback(event)
    }
  }

  private prepareGroups():
    | { ok: true; groups: RotationGroup[] }
    | { ok: false; errorMessage: string } {
    const { input, componentTransformsById, componentNamesById } = this.params
    let orthogonalGroup: RotationGroup | undefined
    let diagonalGroup: RotationGroup | undefined
    const groups: RotationGroup[] = []

    for (const connection of input.connections) {
      const source = findConnectionSourcePad(connection, input.obstacles)
      const componentId = source?.pad.componentId
      const transform = componentId
        ? componentTransformsById?.get(componentId)
        : undefined
      const rotation = transform?.rotation ?? 0

      if (!isMultipleOfAngle(rotation, 45)) {
        const componentName = componentId
          ? componentNamesById?.get(componentId)
          : undefined
        const targetSuffix = componentName ? ` on ${componentName}` : ""
        return {
          ok: false,
          errorMessage: `Dogbone fanout requires pcbRotation to be a multiple of 45° for straight or 45-degree local escapes (got ${formatDegrees(rotation)}°${targetSuffix})`,
        }
      }

      if (isMultipleOfAngle(rotation, 90)) {
        if (!orthogonalGroup) {
          orthogonalGroup = {
            connections: [],
            pivot: { x: 0, y: 0 },
            rotationDegrees: 0,
          }
          groups.push(orthogonalGroup)
        }
        orthogonalGroup.connections.push(connection)
      } else {
        if (!diagonalGroup) {
          diagonalGroup = {
            connections: [],
            pivot: transform?.center ?? { x: 0, y: 0 },
            rotationDegrees: rotation,
          }
          groups.push(diagonalGroup)
        }
        diagonalGroup.connections.push(connection)
      }
    }

    if (groups.length === 0) {
      groups.push({
        connections: [],
        pivot: { x: 0, y: 0 },
        rotationDegrees: 0,
      })
    }

    return { ok: true, groups }
  }

  private restoreAndValidateGroupTraces(
    localTraces: SimplifiedPcbTrace[],
    groupBoardInput: SimpleRouteJson,
    pivot: Point2D,
    rotationDegrees: number,
  ): SimplifiedPcbTrace[] {
    const viaDiameter =
      groupBoardInput.minViaPadDiameter ?? groupBoardInput.minViaDiameter ?? 0.6
    const clearance = groupBoardInput.minTraceToPadEdgeClearance ?? 0.1
    const boardEdgeClearance =
      groupBoardInput.minBoardEdgeClearance ?? clearance
    const boardMargin = viaDiameter / 2 + boardEdgeClearance

    return localTraces.map((localTrace) => {
      const connection = groupBoardInput.connections.find((candidate) =>
        candidate.pointsToConnect.some(
          (point) =>
            point.pcb_port_id &&
            localTrace.connectsTo?.includes(point.pcb_port_id),
        ),
      )
      const source = connection
        ? findConnectionSourcePad(connection, groupBoardInput.obstacles)
        : null
      const localVia = localTrace.route.find(
        (point): point is Extract<typeof point, { route_type: "via" }> =>
          point.route_type === "via",
      )
      const boardVia = localVia
        ? rotatePoint(localVia, pivot, rotationDegrees)
        : undefined

      const restoredRoute = localTrace.route.map((segment, index) => {
        if (segment.route_type === "wire" || segment.route_type === "via") {
          if (index === 0 && segment.route_type === "wire" && source) {
            return {
              ...segment,
              x: source.point.x,
              y: source.point.y,
            }
          }
          if (
            localVia &&
            boardVia &&
            Math.hypot(segment.x - localVia.x, segment.y - localVia.y) <=
              COORD_EPSILON
          ) {
            return {
              ...segment,
              x: boardVia.x,
              y: boardVia.y,
            }
          }
          const rotated = rotatePoint(segment, pivot, rotationDegrees)
          return {
            ...segment,
            x: rotated.x,
            y: rotated.y,
          }
        }
        return {
          ...segment,
          start: rotatePoint(segment.start, pivot, rotationDegrees),
          end: rotatePoint(segment.end, pivot, rotationDegrees),
        }
      })

      const firstPoint = restoredRoute[0]
      if (firstPoint?.route_type === "wire" && boardVia) {
        const dx = Math.abs(boardVia.x - firstPoint.x)
        const dy = Math.abs(boardVia.y - firstPoint.y)
        if (
          dx > COORD_EPSILON &&
          dy > COORD_EPSILON &&
          Math.abs(dx - dy) > COORD_EPSILON
        ) {
          throw new Error(
            "Dogbone fanout requires straight or 45-degree local escapes",
          )
        }
        if (
          boardVia.x < groupBoardInput.bounds.minX + boardMargin - 1e-9 ||
          boardVia.x > groupBoardInput.bounds.maxX - boardMargin + 1e-9 ||
          boardVia.y < groupBoardInput.bounds.minY + boardMargin - 1e-9 ||
          boardVia.y > groupBoardInput.bounds.maxY - boardMargin + 1e-9
        ) {
          throw new Error("Dogbone via violates board-edge clearance")
        }
      }

      return {
        ...localTrace,
        route: restoredRoute,
      }
    })
  }

  getOutputSimpleRouteJson(): SimpleRouteJson {
    const traces = this.solvedTraces ?? this.solveSync()
    return {
      ...this.params.input,
      traces,
      connections: this.params.input.connections.map((connection) => {
        const trace = traces.find(
          (candidate) => candidate.connection_name === connection.name,
        )
        if (!trace) return connection
        const exit = trace.route.at(-1)!
        if (exit.route_type !== "wire") {
          throw new Error("Dogbone fanout lost its exit")
        }
        return {
          ...connection,
          pointsToConnect: connection.pointsToConnect.map((point) => {
            const isHandoff = !point.pcb_port_id
            const relocate = connection.routingPcbGroupId
              ? isHandoff
              : Boolean(
                  point.pcb_port_id &&
                    trace.connectsTo?.includes(point.pcb_port_id),
                )
            if (!relocate) return point
            if (connection.routingPcbGroupId) {
              return { ...point, x: exit.x, y: exit.y, layer: exit.layer }
            }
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

  start() {
    if (this.isRouting) return
    this.isRouting = true

    const prepared = this.prepareGroups()
    if (!prepared.ok) {
      const solverInput: DogboneFanoutSolverInput = {
        input: this.params.input as DogboneFanoutSolverInput["input"],
        fanoutRoutingLayers: this.params.fanoutRoutingLayers,
      }
      this.callbacks.onSolverStarted?.({
        solverName: "DogboneFanoutSolver",
        solverParams: solverInput,
        solverConstructorArgs: [solverInput],
      })
      this.timer = setTimeout(() => {
        if (!this.isRouting) return
        this.callbacks.onSolverEnded?.({
          solverName: "DogboneFanoutSolver",
          solved: false,
          failed: true,
          iterations: 0,
          error: prepared.errorMessage,
        })
        this.isRouting = false
        this.emit({
          type: "error",
          error: new Error(prepared.errorMessage),
        })
      }, 0)
      return
    }

    const { groups } = prepared
    const accumulatedBoardTraces: SimplifiedPcbTrace[] = []
    let totalSteps = 0

    const runGroup = (groupIndex: number) => {
      if (!this.isRouting) return
      const group = groups[groupIndex]!
      const groupBoardInput: SimpleRouteJson = {
        ...this.params.input,
        connections: group.connections,
        traces: [
          ...(this.params.input.traces ?? []),
          ...accumulatedBoardTraces,
        ],
      }
      const rotatedInput = rotateSimpleRouteJson(
        groupBoardInput,
        group.pivot,
        -group.rotationDegrees,
      )
      const solverInput: DogboneFanoutSolverInput = {
        input: rotatedInput as DogboneFanoutSolverInput["input"],
        fanoutRoutingLayers: this.params.fanoutRoutingLayers,
      }
      let pendingEndedEvent:
        | Parameters<NonNullable<DogboneSolverCallbacks["onSolverEnded"]>>[0]
        | undefined

      const inner = new DogboneAutorouter(solverInput, {
        onSolverStarted:
          groupIndex === 0 ? this.callbacks.onSolverStarted : undefined,
        onSolverEnded: (event) => {
          pendingEndedEvent = event
        },
      })
      this.activeInnerAutorouter = inner

      inner.on("progress", (event) => {
        if (!this.isRouting) return
        this.emit({
          ...event,
          steps: totalSteps + event.steps,
          progress: (groupIndex + event.progress) / groups.length,
          debugGraphics: rotateGraphics(
            event.debugGraphics,
            group.pivot,
            group.rotationDegrees,
          ),
        })
      })

      inner.on("error", (event) => {
        if (!this.isRouting) return
        if (pendingEndedEvent) {
          this.callbacks.onSolverEnded?.({
            ...pendingEndedEvent,
            iterations: totalSteps + pendingEndedEvent.iterations,
          })
        }
        this.activeInnerAutorouter = undefined
        this.isRouting = false
        this.emit(event)
      })

      inner.on("complete", (event) => {
        if (!this.isRouting) return
        const groupIterations = pendingEndedEvent?.iterations ?? 0
        try {
          const restored = this.restoreAndValidateGroupTraces(
            event.traces as unknown as SimplifiedPcbTrace[],
            groupBoardInput,
            group.pivot,
            group.rotationDegrees,
          )
          accumulatedBoardTraces.push(...restored)
          totalSteps += groupIterations

          if (groupIndex + 1 < groups.length) {
            runGroup(groupIndex + 1)
            return
          }

          this.solvedTraces = accumulatedBoardTraces
          this.callbacks.onSolverEnded?.({
            solverName: "DogboneFanoutSolver",
            solved: true,
            failed: false,
            iterations: totalSteps,
            error: null,
          })
          this.activeInnerAutorouter = undefined
          this.isRouting = false
          this.emit({
            type: "complete",
            traces: accumulatedBoardTraces,
          })
        } catch (error) {
          const err = error instanceof Error ? error : new Error(String(error))
          this.callbacks.onSolverEnded?.({
            solverName: "DogboneFanoutSolver",
            solved: false,
            failed: true,
            iterations: totalSteps + groupIterations,
            error: err.message,
          })
          this.activeInnerAutorouter = undefined
          this.isRouting = false
          this.emit({ type: "error", error: err })
        }
      })

      inner.start()
    }

    runGroup(0)
  }

  stop() {
    this.isRouting = false
    if (this.timer) clearTimeout(this.timer)
    this.activeInnerAutorouter?.stop()
    this.activeInnerAutorouter = undefined
  }

  solveSync(): SimplifiedPcbTrace[] {
    const prepared = this.prepareGroups()
    if (!prepared.ok) {
      throw new Error(prepared.errorMessage)
    }

    const accumulatedBoardTraces: SimplifiedPcbTrace[] = []
    for (const group of prepared.groups) {
      const groupBoardInput: SimpleRouteJson = {
        ...this.params.input,
        connections: group.connections,
        traces: [
          ...(this.params.input.traces ?? []),
          ...accumulatedBoardTraces,
        ],
      }
      const rotatedInput = rotateSimpleRouteJson(
        groupBoardInput,
        group.pivot,
        -group.rotationDegrees,
      )
      const inner = new DogboneAutorouter({
        input: rotatedInput as DogboneFanoutSolverInput["input"],
        fanoutRoutingLayers: this.params.fanoutRoutingLayers,
      })
      const localTraces = inner.solveSync() as unknown as SimplifiedPcbTrace[]
      const restored = this.restoreAndValidateGroupTraces(
        localTraces,
        groupBoardInput,
        group.pivot,
        group.rotationDegrees,
      )
      accumulatedBoardTraces.push(...restored)
    }

    this.solvedTraces = accumulatedBoardTraces
    return accumulatedBoardTraces
  }
}
