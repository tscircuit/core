import {
  DogboneAutorouter,
  type DogboneFanoutSolverInput,
  type DogboneSolverCallbacks,
} from "@tscircuit/dogbone-solver"
import type { CircuitJsonUtilObjects } from "@tscircuit/circuit-json-util"
import type {
  AutorouterCompleteEvent,
  AutorouterErrorEvent,
  AutorouterProgressEvent,
  GenericLocalAutorouter,
} from "./GenericLocalAutorouter"
import type {
  Obstacle,
  SimpleRouteBounds,
  SimpleRouteJson,
  SimplifiedPcbTrace,
} from "./SimpleRouteJson"

export interface PcbComponentTransform {
  rotationDeg: number
  center: { x: number; y: number }
}

const ANGLE_EPSILON_DEG = 1e-4
const POINT_EPSILON_MM = 1e-5

const normalizeMod90 = (deg: number): number => {
  const mod = ((deg % 90) + 90) % 90
  return mod > 90 - ANGLE_EPSILON_DEG ? 0 : mod
}

const normalizeMod180 = (deg: number): number => {
  const mod = ((deg % 180) + 180) % 180
  return mod > 180 - ANGLE_EPSILON_DEG ? 0 : mod
}

const isRightAngleDeg = (deg: number): boolean =>
  normalizeMod90(deg) < ANGLE_EPSILON_DEG

const rotatePoint = (
  point: { x: number; y: number },
  pivot: { x: number; y: number },
  radians: number,
): { x: number; y: number } => {
  const dx = point.x - pivot.x
  const dy = point.y - pivot.y
  const cos = Math.cos(radians)
  const sin = Math.sin(radians)
  return {
    x: pivot.x + dx * cos - dy * sin,
    y: pivot.y + dx * sin + dy * cos,
  }
}

export const getPcbComponentTransformsById = (
  db: CircuitJsonUtilObjects,
): ReadonlyMap<string, PcbComponentTransform> => {
  const transformsById = new Map<string, PcbComponentTransform>()
  for (const pcbComponent of db.pcb_component.list()) {
    transformsById.set(pcbComponent.pcb_component_id, {
      rotationDeg: pcbComponent.rotation ?? 0,
      center: { x: pcbComponent.center.x, y: pcbComponent.center.y },
    })
  }
  return transformsById
}

const transformObstacle = (
  obstacle: Obstacle,
  pivot: { x: number; y: number },
  angleDeg: number,
): Obstacle => {
  const radians = (angleDeg * Math.PI) / 180
  const center = rotatePoint(obstacle.center, pivot, radians)
  if (obstacle.shape === "circle") {
    return { ...obstacle, center }
  }

  const nextRot = normalizeMod180((obstacle.ccwRotationDegrees ?? 0) + angleDeg)
  if (nextRot < ANGLE_EPSILON_DEG) {
    return {
      ...obstacle,
      center,
      ccwRotationDegrees: undefined,
    }
  }
  if (Math.abs(nextRot - 90) < ANGLE_EPSILON_DEG) {
    return {
      ...obstacle,
      center,
      width: obstacle.height,
      height: obstacle.width,
      ccwRotationDegrees: undefined,
    }
  }

  // Non-axis-aligned external obstacle in the component frame: use its
  // conservative axis-aligned bounding envelope so vias cannot intrude.
  const rad = (nextRot * Math.PI) / 180
  const c = Math.abs(Math.cos(rad))
  const s = Math.abs(Math.sin(rad))
  return {
    ...obstacle,
    center,
    width: obstacle.width * c + obstacle.height * s,
    height: obstacle.width * s + obstacle.height * c,
    ccwRotationDegrees: undefined,
  }
}

const transformTraceRoute = (
  route: SimplifiedPcbTrace["route"],
  pivot: { x: number; y: number },
  radians: number,
): SimplifiedPcbTrace["route"] =>
  route.map((segment) => {
    if (segment.route_type === "wire" || segment.route_type === "via") {
      const p = rotatePoint(segment, pivot, radians)
      return { ...segment, x: p.x, y: p.y }
    }
    return {
      ...segment,
      start: rotatePoint(segment.start, pivot, radians),
      end: rotatePoint(segment.end, pivot, radians),
    }
  })

const computeRotatedBounds = (
  bounds: SimpleRouteBounds,
  pivot: { x: number; y: number },
  radians: number,
  rotatedSourcePads: Array<{ x: number; y: number }>,
  margin: number,
): SimpleRouteBounds => {
  const boardCenter = {
    x: (bounds.minX + bounds.maxX) / 2,
    y: (bounds.minY + bounds.maxY) / 2,
  }
  const hw = (bounds.maxX - bounds.minX) / 2
  const hh = (bounds.maxY - bounds.minY) / 2
  const c = Math.abs(Math.cos(radians))
  const s = Math.abs(Math.sin(radians))
  const scale = Math.min(hw / (hw * c + hh * s), hh / (hw * s + hh * c))
  const rotCenter = rotatePoint(boardCenter, pivot, radians)
  const inscribed: SimpleRouteBounds = {
    minX: rotCenter.x - hw * scale,
    maxX: rotCenter.x + hw * scale,
    minY: rotCenter.y - hh * scale,
    maxY: rotCenter.y + hh * scale,
  }

  const padsFitInscribed =
    rotatedSourcePads.length > 0 &&
    rotatedSourcePads.every(
      (p) =>
        p.x >= inscribed.minX + margin &&
        p.x <= inscribed.maxX - margin &&
        p.y >= inscribed.minY + margin &&
        p.y <= inscribed.maxY - margin,
    )
  if (padsFitInscribed) return inscribed

  // Fall back to circumscribed corners in the solver frame and enforce exact
  // board-edge clearance after rotating output vias back into board space.
  const corners = [
    rotatePoint({ x: bounds.minX, y: bounds.minY }, pivot, radians),
    rotatePoint({ x: bounds.maxX, y: bounds.minY }, pivot, radians),
    rotatePoint({ x: bounds.maxX, y: bounds.maxY }, pivot, radians),
    rotatePoint({ x: bounds.minX, y: bounds.maxY }, pivot, radians),
  ]
  return {
    minX: Math.min(...corners.map((p) => p.x)),
    maxX: Math.max(...corners.map((p) => p.x)),
    minY: Math.min(...corners.map((p) => p.y)),
    maxY: Math.max(...corners.map((p) => p.y)),
  }
}

const findSharedNonOrthogonalFrame = (
  input: SimpleRouteJson,
  componentTransformsById?: ReadonlyMap<string, PcbComponentTransform>,
): PcbComponentTransform | null => {
  if (!componentTransformsById || componentTransformsById.size === 0) {
    return null
  }

  const sourceComponentIds = new Set<string>()
  for (const connection of input.connections) {
    for (const point of connection.pointsToConnect) {
      if (!point.pcb_port_id) continue
      const pad = input.obstacles.find(
        (obstacle) =>
          obstacle.componentId &&
          Math.hypot(obstacle.center.x - point.x, obstacle.center.y - point.y) <
            1e-6,
      )
      if (pad?.componentId) {
        sourceComponentIds.add(pad.componentId)
        break
      }
    }
  }

  let sharedFrame: PcbComponentTransform | null = null
  for (const componentId of sourceComponentIds) {
    const transform = componentTransformsById.get(componentId)
    if (!transform || isRightAngleDeg(transform.rotationDeg)) continue
    if (!sharedFrame) {
      sharedFrame = transform
    } else if (
      Math.abs(
        normalizeMod90(transform.rotationDeg) -
          normalizeMod90(sharedFrame.rotationDeg),
      ) > ANGLE_EPSILON_DEG
    ) {
      return null
    }
  }

  return sharedFrame
}

const transformSimpleRouteJsonToFrame = (
  input: SimpleRouteJson,
  frame: PcbComponentTransform,
): SimpleRouteJson => {
  const undoDeg = -frame.rotationDeg
  const undoRad = (undoDeg * Math.PI) / 180
  const viaDiameter = input.minViaPadDiameter ?? input.minViaDiameter ?? 0.6
  const boardEdgeClearance =
    input.minBoardEdgeClearance ?? input.minTraceToPadEdgeClearance ?? 0.1
  const margin = viaDiameter / 2 + boardEdgeClearance

  const rotatedObstacles = input.obstacles.map((obstacle) =>
    transformObstacle(obstacle, frame.center, undoDeg),
  )
  const rotatedConnections = input.connections.map((connection) => ({
    ...connection,
    pointsToConnect: connection.pointsToConnect.map((point) => {
      const p = rotatePoint(point, frame.center, undoRad)
      return { ...point, x: p.x, y: p.y }
    }),
  }))
  const rotatedSourcePads = rotatedConnections.flatMap((connection) =>
    connection.pointsToConnect.filter((point) => point.pcb_port_id),
  )

  return {
    ...input,
    bounds: computeRotatedBounds(
      input.bounds,
      frame.center,
      undoRad,
      rotatedSourcePads,
      margin,
    ),
    obstacles: rotatedObstacles,
    connections: rotatedConnections,
    traces: input.traces?.map((trace) => ({
      ...trace,
      route: transformTraceRoute(trace.route, frame.center, undoRad),
    })),
  }
}

class RotatedDogboneAutorouter implements GenericLocalAutorouter {
  private readonly inner: DogboneAutorouter
  private readonly originalInput: SimpleRouteJson
  private readonly frame: PcbComponentTransform
  private readonly portCoordsById: Map<string, { x: number; y: number }>

  constructor(
    params: DogboneFanoutSolverInput,
    frame: PcbComponentTransform,
    callbacks: DogboneSolverCallbacks = {},
  ) {
    this.originalInput = params.input
    this.frame = frame
    this.portCoordsById = new Map()
    for (const connection of params.input.connections) {
      for (const point of connection.pointsToConnect) {
        if (point.pcb_port_id) {
          this.portCoordsById.set(point.pcb_port_id, { x: point.x, y: point.y })
        }
      }
    }
    const alignedInput = transformSimpleRouteJsonToFrame(params.input, frame)
    this.inner = new DogboneAutorouter(
      { ...params, input: alignedInput },
      callbacks,
    )
  }

  get input(): SimpleRouteJson {
    return this.originalInput
  }

  get isRouting(): boolean {
    return this.inner.isRouting
  }

  set isRouting(value: boolean) {
    this.inner.isRouting = value
  }

  private transformTracesToBoardSpace(
    traces: SimplifiedPcbTrace[],
  ): SimplifiedPcbTrace[] {
    const restoreRad = (this.frame.rotationDeg * Math.PI) / 180
    const viaDiameter =
      this.originalInput.minViaPadDiameter ??
      this.originalInput.minViaDiameter ??
      0.6
    const boardEdgeClearance =
      this.originalInput.minBoardEdgeClearance ??
      this.originalInput.minTraceToPadEdgeClearance ??
      0.1
    const margin = viaDiameter / 2 + boardEdgeClearance
    const { minX, maxX, minY, maxY } = this.originalInput.bounds

    return traces.map((trace) => {
      const rotatedRoute = transformTraceRoute(
        trace.route,
        this.frame.center,
        restoreRad,
      )

      // Snap the starting pad coordinate back to the exact original port
      // position so trig rounding does not drift off the pad center.
      const first = rotatedRoute[0]
      if (first?.route_type === "wire" && trace.connectsTo) {
        for (const id of trace.connectsTo) {
          const origPort = this.portCoordsById.get(id)
          if (
            origPort &&
            Math.hypot(first.x - origPort.x, first.y - origPort.y) <
              POINT_EPSILON_MM
          ) {
            rotatedRoute[0] = { ...first, x: origPort.x, y: origPort.y }
            break
          }
        }
      }

      for (const segment of rotatedRoute) {
        if (segment.route_type === "via") {
          if (
            segment.x < minX + margin ||
            segment.x > maxX - margin ||
            segment.y < minY + margin ||
            segment.y > maxY - margin
          ) {
            throw new Error("Dogbone via violates board-edge clearance")
          }
        }
      }

      return { ...trace, route: rotatedRoute }
    })
  }

  on(event: "complete", callback: (ev: AutorouterCompleteEvent) => void): void
  on(event: "error", callback: (ev: AutorouterErrorEvent) => void): void
  on(event: "progress", callback: (ev: AutorouterProgressEvent) => void): void
  on(event: "complete" | "error" | "progress", callback: (ev: any) => void) {
    if (event === "complete") {
      this.inner.on("complete", (ev) => {
        try {
          callback({
            ...ev,
            traces: this.transformTracesToBoardSpace(ev.traces),
          })
        } catch (error) {
          this.inner.stop()
          throw error
        }
      })
      return
    }
    if (event === "error") {
      this.inner.on("error", callback)
      return
    }
    this.inner.on("progress", callback)
  }

  start(): void {
    this.inner.start()
  }

  stop(): void {
    this.inner.stop()
  }

  solveSync(): SimplifiedPcbTrace[] {
    return this.transformTracesToBoardSpace(this.inner.solveSync())
  }

  getOutputSimpleRouteJson(): SimpleRouteJson {
    const innerOutput = this.inner.getOutputSimpleRouteJson()
    const traces = this.transformTracesToBoardSpace(innerOutput.traces ?? [])
    const restoreRad = (this.frame.rotationDeg * Math.PI) / 180

    return {
      ...this.originalInput,
      traces,
      connections: this.originalInput.connections.map((origConnection, idx) => {
        const innerConn = innerOutput.connections[idx]
        if (!innerConn) return origConnection
        return {
          ...innerConn,
          pointsToConnect: innerConn.pointsToConnect.map((pt, ptIdx) => {
            const origPt = origConnection.pointsToConnect[ptIdx]
            if (
              origPt &&
              origPt.pcb_port_id &&
              origPt.pcb_port_id === pt.pcb_port_id
            ) {
              return origPt
            }
            const restored = rotatePoint(pt, this.frame.center, restoreRad)
            return { ...pt, x: restored.x, y: restored.y }
          }),
        }
      }),
    }
  }
}

export const createDogboneAutorouter = (
  params: DogboneFanoutSolverInput,
  options: DogboneSolverCallbacks & {
    componentTransformsById?: ReadonlyMap<string, PcbComponentTransform>
  } = {},
): GenericLocalAutorouter => {
  const { componentTransformsById, ...callbacks } = options
  const frame = findSharedNonOrthogonalFrame(
    params.input,
    componentTransformsById,
  )
  if (!frame) {
    return new DogboneAutorouter(params, callbacks)
  }
  return new RotatedDogboneAutorouter(params, frame, callbacks)
}
