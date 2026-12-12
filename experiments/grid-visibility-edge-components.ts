import {
  LengthSearchFrontier,
  type LengthSearchLabel,
} from "./length-search-frontier"
import { GridComponents } from "./grid-components"
import { getBoardGrid } from "./board-grid"
import type { Point, SimpleRouteJson } from "./types"
import type { GridHeap } from "./grid-heap"
import { acquireGridScratch, type GridScratchLease } from "./grid-scratch"
import { distance, length, simplify, segmentDistance } from "./geometry"
import {
  VectorScene,
  clearanceToCopper,
  copperTooClosePrepared,
  prepareCopper,
  type PreparedCopper,
  fixedCopper,
  type Copper,
} from "./vector-scene"
import { connectors } from "./vector-visibility"

class CopperBuckets {
  private dense?: Array<CopperEntry[] | undefined>
  private sparse?: Map<number, CopperEntry[]>
  readonly storageBytes: number
  readonly minX: number
  readonly minY: number
  readonly maxX: number
  readonly maxY: number
  readonly width: number
  constructor(bounds: SimpleRouteJson["bounds"]) {
    this.minX = Math.floor(bounds.minX)
    this.minY = Math.floor(bounds.minY)
    this.maxX = Math.ceil(bounds.maxX) + 1
    this.maxY = Math.ceil(bounds.maxY) + 1
    this.width = this.maxX - this.minX + 1
    const cells = this.width * (this.maxY - this.minY + 1)
    // Common package-sized searches have only a few thousand 1 mm cells.
    // Direct indexing avoids a hash lookup on every continuous edge check;
    // retain sparse storage for unusually large boards.
    if (cells <= 65536) {
      this.dense = new Array(cells)
      this.storageBytes = cells * 8
    } else {
      this.sparse = new Map()
      this.storageBytes = 0
    }
  }
  add(x: number, y: number, entry: CopperEntry) {
    if (x < this.minX || x > this.maxX || y < this.minY || y > this.maxY) return
    const key = x - this.minX + (y - this.minY) * this.width
    let bucket = this.dense ? this.dense[key] : this.sparse!.get(key)
    if (!bucket) {
      bucket = []
      if (this.dense) this.dense[key] = bucket
      else this.sparse!.set(key, bucket)
    }
    if (bucket[bucket.length - 1] !== entry) bucket.push(entry)
  }
  addCopper(entry: CopperEntry, margin: number) {
    const c = entry.copper
    const box = (minX: number, maxX: number, minY: number, maxY: number) => {
      for (let x = Math.floor(minX); x <= Math.floor(maxX); x++)
        for (let y = Math.floor(minY); y <= Math.floor(maxY); y++)
          this.add(x, y, entry)
    }
    if (c.rect) {
      box(entry.minX, entry.maxX, entry.minY, entry.maxY)
      return
    }
    const dx = c.b.x - c.a.x,
      dy = c.b.y - c.a.y
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))))
    // Each segment point lies within half a sample interval on each axis.
    // Expand by that interval and the copper clearance to cover the entire
    // capsule, without filling a long diagonal's mostly empty bounding box.
    const rx = c.radius + margin + Math.abs(dx) / (2 * steps) + 1e-9
    const ry = c.radius + margin + Math.abs(dy) / (2 * steps) + 1e-9
    for (let i = 0; i <= steps; i++) {
      const x = c.a.x + (dx * i) / steps,
        y = c.a.y + (dy * i) / steps
      box(x - rx, x + rx, y - ry, y + ry)
    }
  }
  get(x: number, y: number) {
    if (x < this.minX || x > this.maxX || y < this.minY || y > this.maxY)
      return undefined
    const key = x - this.minX + (y - this.minY) * this.width
    return this.dense ? this.dense[key] : this.sparse!.get(key)
  }
  *values() {
    if (this.dense) {
      for (const bucket of this.dense) if (bucket) yield bucket
    } else yield* this.sparse!.values()
  }
}

interface CopperEntry extends PreparedCopper {
  minX: number
  maxX: number
  minY: number
  maxY: number
}

type Attachment = { id: number; path: Point[] }

export interface GridRoutingAccess {
  readonly nx: number
  readonly ny: number
  readonly cellCount: number
  readonly starts: readonly Attachment[]
  readonly ends: readonly Attachment[]
  readonly neighbors: readonly {
    dx: number
    dy: number
    offset: number
    cost: number
    bit: number
    reverse: number
  }[]
  point(id: number): Point
  isBlocked(id: number): boolean
  hardEdgeIsClear(
    id: number,
    neighbor: GridRoutingAccess["neighbors"][number],
  ): boolean
  softEdgeIsClear(a: Point, b: Point): boolean
}

interface HardGrid {
  components?: GridComponents
  needsEdgeComponents?: boolean
  hasEdgeComponents?: boolean
  attachments: Map<string, Attachment[]>
  blocked: Uint8Array
  edgeKnown: Uint8Array
  edgeBlocked: Uint8Array
  buckets: CopperBuckets
  bytes: number
}
interface SoftGrid {
  edgeKnown: Uint8Array
  edgeBlocked: Uint8Array
  copper: Map<string, CopperEntry>
  lease: { active: boolean }
  bytes: number
}
// Consecutive negotiation searches usually change only a few routes. Reuse
// their visibility answers after invalidating the changed copper's halo. A
// lease prevents a live search from sharing mutable answers with another one.
const softGrids = new WeakMap<SimpleRouteJson, Map<string, SoftGrid>>()
const maxSoftGridBytes = 16 * 1024 * 1024
const emptyEdgeBytes = new Uint8Array(0)

// Request-local memoization, never saved route geometry. A content key prevents
// stale occupancy when negotiated copper changes; cap retained grids at 64 MiB.
const hardGrids = new WeakMap<SimpleRouteJson, Map<string, HardGrid>>()
const maxHardGridBytes = 64 * 1024 * 1024

// Bounds include the routing clearance. They only reject distant geometry;
// possible contacts still use the original continuous distance predicate.
function copperEntry(copper: Copper, margin: number): CopperEntry {
  const r = copper.rect ?? {
    minX: Math.min(copper.a.x, copper.b.x) - copper.radius,
    maxX: Math.max(copper.a.x, copper.b.x) + copper.radius,
    minY: Math.min(copper.a.y, copper.b.y) - copper.radius,
    maxY: Math.max(copper.a.y, copper.b.y) + copper.radius,
  }
  return {
    ...prepareCopper({
      ...copper,
      a: { ...copper.a },
      b: { ...copper.b },
      rect: copper.rect ? { ...copper.rect } : undefined,
      orientedRect: copper.orientedRect
        ? {
            boardToPad: { ...copper.orientedRect.boardToPad },
            padToBoard: { ...copper.orientedRect.padToBoard },
            rect: { ...copper.orientedRect.rect },
          }
        : undefined,
    }),
    minX: r.minX - margin,
    maxX: r.maxX + margin,
    minY: r.minY - margin,
    maxY: r.maxY + margin,
  }
}

// The reference searches a compact rectangle around the packages. Derive that
// rectangle from this layer's copper and terminals, leaving one lane pitch per
// connection outside the occupied envelope. No board coordinates are assumed.
function routingBounds(scene: VectorScene, step: number) {
  const input = scene.input,
    board = input.bounds
  const layer = scene.connection.pointsToConnect[0].layer
  const copper = fixedCopper(input).filter((c) => c.layer === layer)
  const points = input.connections.flatMap((c) => c.pointsToConnect)
  for (const c of copper) {
    if (c.rect)
      points.push(
        { x: c.rect.minX, y: c.rect.minY, layer },
        { x: c.rect.maxX, y: c.rect.maxY, layer },
      )
    else
      points.push(
        {
          x: Math.min(c.a.x, c.b.x) - c.radius,
          y: Math.min(c.a.y, c.b.y) - c.radius,
          layer,
        },
        {
          x: Math.max(c.a.x, c.b.x) + c.radius,
          y: Math.max(c.a.y, c.b.y) + c.radius,
          layer,
        },
      )
  }
  const minX = Math.min(...points.map((p) => p.x)),
    maxX = Math.max(...points.map((p) => p.x))
  const minY = Math.min(...points.map((p) => p.y)),
    maxY = Math.max(...points.map((p) => p.y))
  const pitch =
    input.minTraceWidth +
    (input.minTraceToPadEdgeClearance ?? input.defaultObstacleMargin ?? 0.075)
  const margin = Math.max(
    2,
    input.connections.length * pitch,
    Math.min(maxX - minX, maxY - minY) / 2,
  )
  const lo = (n: number, origin: number) =>
    origin + Math.floor((n - origin) / step) * step
  const hi = (n: number, origin: number) =>
    origin + Math.ceil((n - origin) / step) * step
  return {
    minX: Math.max(board.minX, lo(minX - margin, board.minX)),
    maxX: Math.min(board.maxX, hi(maxX + margin, board.minX)),
    minY: Math.max(board.minY, lo(minY - margin, board.minY)),
    maxY: Math.min(board.maxY, hi(maxY + margin, board.minY)),
  }
}

/** Grid coordinates and negotiated congestion history without occupancy or A*.
 * Paired routes only need this projection; building a search would also rasterize
 * copper and attach terminals that the pair router never reads. */
export class GridHistoryProjector {
  protected readonly packageGrid: boolean
  protected readonly gridBounds: SimpleRouteJson["bounds"]
  protected nx: number
  protected ny: number
  protected stepSize: number
  protected origin: Point
  protected xs: Float64Array
  protected ys: Float64Array
  constructor(
    readonly scene: VectorScene,
    grid?: { step?: number; bounds?: SimpleRouteJson["bounds"] },
  ) {
    this.packageGrid = scene.input.obstacles.some((o) => o.componentId)
    // Dense package searches use a half-trace-width grid; callers can select
    // the finer, separately bounded grid used for paired approaches.
    this.stepSize = Math.max(
      0.01,
      grid?.step ?? scene.input.minTraceWidth / (this.packageGrid ? 2 : 1),
    )
    const b =
      grid?.bounds ??
      (this.packageGrid
        ? routingBounds(scene, this.stepSize)
        : scene.input.bounds)
    this.gridBounds = b
    this.origin = { x: b.minX, y: b.minY }
    this.nx = Math.ceil((b.maxX - b.minX) / this.stepSize) + 1
    this.ny = Math.ceil((b.maxY - b.minY) / this.stepSize) + 1
    this.xs = Float64Array.from(
      { length: this.nx },
      (_, x) => this.origin.x + x * this.stepSize,
    )
    this.ys = Float64Array.from(
      { length: this.ny },
      (_, y) => this.origin.y + y * this.stepSize,
    )
    if (this.cellCount > 8_000_000)
      throw Error("Dense grid search budget exceeded")
  }
  get cellCount() {
    return this.nx * this.ny
  }
  penalizeIntersection(
    history: Float32Array,
    a: Point,
    b: Point,
    c: Point,
    d: Point,
    radius: number,
    wholeSegments = false,
    increment = wholeSegments ? 0.3 : 1,
  ) {
    // Reference negotiated-route.ts accumulates history along both colliding
    // segments. Charging only the crossing point lets it slide along the same
    // corridor indefinitely without changing the routes' topology.
    const touched = new Set<number>()
    const testedBoth = new Set<number>()
    for (const [start, end] of [
      [a, b],
      [c, d],
    ]) {
      // Adjacent segment samples repeatedly visit the same halo cells. Their
      // geometry is unchanged: test each cell once per segment, or once for
      // the whole crossing when the cell must belong to both segments.
      const tested = wholeSegments ? new Set<number>() : testedBoth
      const samples = Math.max(
        1,
        Math.ceil(distance(start, end) / this.stepSize),
      )
      for (let i = 0; i <= samples; i++) {
        const p = {
          x: start.x + ((end.x - start.x) * i) / samples,
          y: start.y + ((end.y - start.y) * i) / samples,
        }
        const cx = Math.round((p.x - this.origin.x) / this.stepSize),
          cy = Math.round((p.y - this.origin.y) / this.stepSize),
          n = Math.ceil(radius / this.stepSize)
        for (let dy = -n; dy <= n; dy++)
          for (let dx = -n; dx <= n; dx++) {
            if (
              cx + dx < 0 ||
              cx + dx >= this.nx ||
              cy + dy < 0 ||
              cy + dy >= this.ny
            )
              continue
            const id = cx + dx + (cy + dy) * this.nx
            if (touched.has(id) || tested.has(id)) continue
            tested.add(id)
            const point = this.point(id)
            if (segmentDistance([point, point], [start, end]) > radius) continue
            if (
              !wholeSegments &&
              (segmentDistance([point, point], [a, b]) > radius ||
                segmentDistance([point, point], [c, d]) > radius)
            )
              continue
            touched.add(id)
          }
      }
    }
    for (const id of touched) history[id] += increment
  }
  protected point(id: number): Point {
    return {
      x: this.xs[id % this.nx],
      y: this.ys[Math.floor(id / this.nx)],
    }
  }
}

/** Single-layer A* adapted from the reference board's routing/single-layer.ts:
 * https://tscircuit.com/seveibar/am3352-ram-dogbone-and-single-layer-route-test
 * Uses its octile heuristic and additive occupancy/history costs. Continuous
 * edge clearance and exact endpoint connectors extend the original raster search.
 * Bounded octilinear grid in board-world mm (+X right, +Y up).
 * Conservative occupied cells accelerate dense pad fields. Every accepted edge
 * and endpoint connector is checked against continuous copper geometry. */
export class GridVisibilitySearch extends GridHistoryProjector {
  /** Shared continuous occupancy predicates for a search that changes layers.
   * The caller owns its frontier; no A* scratch arrays are exposed. */
  getRoutingAccess(): GridRoutingAccess {
    return {
      nx: this.nx,
      ny: this.ny,
      cellCount: this.cellCount,
      starts: this.startAttachments,
      ends: this.endAttachments,
      neighbors: this.neighbors,
      point: (id) => this.point(id),
      isBlocked: (id) => !!this.blocked[id],
      hardEdgeIsClear: (id, neighbor) => this.hardEdgeIsClear(id, neighbor),
      softEdgeIsClear: (a, b) =>
        this.edgeClear(a.x, a.y, b.x, b.y, this.softBuckets),
    }
  }
  private hardEdgeIsClear(
    id: number,
    neighbor: GridRoutingAccess["neighbors"][number],
  ): boolean {
    const next = id + neighbor.offset
    if (!(this.hardEdgeKnown[id] & neighbor.bit)) {
      this.hardEdgeKnown[id] |= neighbor.bit
      this.hardEdgeKnown[next] |= neighbor.reverse
      const a = this.point(id),
        b = this.point(next)
      if (
        (this.scene.input.outline?.length &&
          !this.scene.boardEdgeIsClear(a, b)) ||
        !this.edgeClear(a.x, a.y, b.x, b.y, this.copperBuckets)
      ) {
        this.hardEdgeBlocked[id] |= neighbor.bit
        this.hardEdgeBlocked[next] |= neighbor.reverse
      }
    }
    return !(this.hardEdgeBlocked[id] & neighbor.bit)

  }

  private createEdgeComponents(): GridComponents {
    const horizontal = this.neighbors.find(
      (neighbor) => neighbor.dx === 1 && neighbor.dy === 0,
    )!
    const nextRow = this.neighbors.filter((neighbor) => neighbor.dy === 1)
    return new GridComponents({
      blocked: this.blocked,
      width: this.nx,
      edgeIsClear: (from, to) => {
        const fromColumn = from % this.nx
        const toColumn = to % this.nx
        if (to - from === 1 && toColumn > fromColumn)
          return this.hardEdgeIsClear(from, horizontal)
        return this.hardEdgeIsClear(from, nextRow[toColumn - fromColumn + 1]!)
      },
    })
  }

  expanded = 0
  failed = false
  solved = false
  result: Point[] = []
  private hardGrid?: HardGrid
  private heap!: GridHeap
  private lengthFrontier?: LengthSearchFrontier
  private scratchLease?: GridScratchLease
  private neighbors: Array<{
    dx: number
    dy: number
    offset: number
    cost: number
    bit: number
    reverse: number
  }>
  private travel?: Float64Array
  private maxLength = Infinity
  private best!: Float64Array
  private parent!: Int32Array
  private blocked: Uint8Array
  private softMargin: number
  private softBuckets?: CopperBuckets
  private readonly hasSoftCopper: boolean
  private softEdgeKnown: Uint8Array = emptyEdgeBytes
  private softMemoLease?: { active: boolean }
  private softEdgeBlocked: Uint8Array = emptyEdgeBytes
  private hardEdgeKnown: Uint8Array
  private hardEdgeBlocked: Uint8Array
  private copperBuckets: CopperBuckets
  private goal = -1
  private startPath: Point[] = []
  private endPath: Point[] = []
  private startAttachments: Attachment[] = []
  private endAttachments: Attachment[] = []
  private alternateAttachments = false
  private rootPaths = new Map<number, Point[]>()
  private goalPaths = new Map<number, Point[]>()
  private attachmentResult?: { score: number; path: Point[] }
  private goalBounds!: {
    minX: number
    maxX: number
    minY: number
    maxY: number
  }
  private hx: Float64Array
  private hy: Float64Array
  constructor(
    scene: VectorScene,
    readonly start: Point,
    readonly end: Point,
    softCopper: Copper[] = [],
    private penalty = 4,
    private history?: Float32Array,
    grid?: {
      step?: number
      maxLength?: number
      /** Preserve cost/length alternatives for hard length budgets. */
      paretoLength?: boolean
      allTerminalAttachments?: boolean
      nearestTerminalAttachments?: boolean
      /** Advance attachment retries only when explicitly negotiating sites. */
      checkReachability?: boolean
      starts?: Point[]
      ends?: Point[]
      bounds?: SimpleRouteJson["bounds"]
    },
  ) {
    super(scene, grid)
    const b = this.gridBounds
    // Physical soft clearance keeps legal parallel BGA lanes available.
    this.softMargin = scene.margin
    this.hasSoftCopper = softCopper.some(
      (c) => c.layer === scene.connection.pointsToConnect[0].layer,
    )
    this.copperBuckets = new CopperBuckets(b)
    this.neighbors = []
    for (let dy = -1; dy <= 1; dy++)
      for (let dx = -1; dx <= 1; dx++) {
        if (!(dx || dy)) continue
        const direction = (dy + 1) * 3 + dx + 1
        const index = direction > 4 ? direction - 1 : direction
        this.neighbors.push({
          dx,
          dy,
          offset: dx + dy * this.nx,
          cost: dx && dy ? Math.SQRT2 : 1,
          bit: 1 << index,
          reverse: 1 << (7 - index),
        })
      }
    const ends = grid?.ends ?? [end]
    this.goalBounds = {
      minX: Math.min(...ends.map((p) => p.x)),
      maxX: Math.max(...ends.map((p) => p.x)),
      minY: Math.min(...ends.map((p) => p.y)),
      maxY: Math.max(...ends.map((p) => p.y)),
    }
    this.hx = this.xs.map(
      (x) =>
        Math.max(this.goalBounds.minX - x, x - this.goalBounds.maxX, 0) /
        this.stepSize,
    )
    this.hy = this.ys.map(
      (y) =>
        Math.max(this.goalBounds.minY - y, y - this.goalBounds.maxY, 0) /
        this.stepSize,
    )
    const n = this.nx * this.ny
    const grids = hardGrids.get(scene.input) ?? new Map<string, HardGrid>()
    hardGrids.set(scene.input, grids)
    const gridKey = JSON.stringify([
      b.minX,
      b.minY,
      b.maxX,
      b.maxY,
      this.nx,
      this.ny,
      this.stepSize,
      scene.margin,
      scene.width,
      scene.input.minBoardEdgeClearance,
      scene.input.bounds,
      scene.input.outline,
      scene.copper.map((c) => [
        c.a.x,
        c.a.y,
        c.b.x,
        c.b.y,
        c.radius,
        c.rect,
        c.orientedRect,
      ]),
    ])
    let cachedGrid = grids.get(gridKey)
    const attachments =
      cachedGrid?.attachments ?? new Map<string, Attachment[]>()
    if (cachedGrid) {
      grids.delete(gridKey)
      grids.set(gridKey, cachedGrid)
    }
    this.blocked = cachedGrid?.blocked ?? new Uint8Array(n)
    this.hardEdgeKnown = cachedGrid?.edgeKnown ?? new Uint8Array(n)
    this.hardEdgeBlocked = cachedGrid?.edgeBlocked ?? new Uint8Array(n)
    if (cachedGrid) this.copperBuckets = cachedGrid.buckets
    this.maxLength = grid?.maxLength ?? Infinity
    if (grid?.paretoLength && Number.isFinite(this.maxLength))
      this.lengthFrontier = new LengthSearchFrontier()
    let componentIndex = cachedGrid?.components
    if (!cachedGrid) {
      if (scene.input.outline?.length)
        this.blocked.set(
          getBoardGrid({
            input: scene.input,
            copperRadiusMm: scene.width / 2,
            xs: this.xs,
            ys: this.ys,
            step: this.stepSize,
          }),
        )
      // Adjacent samples of a long segment overlap. Test each cell at most
      // once per copper item, including clear cells in its bounding halo.
      const testedBy = new Uint32Array(n)
      let copperStamp = 0
      const markBox = (
        minX: number,
        maxX: number,
        minY: number,
        maxY: number,
        entry: CopperEntry,
      ) => {
        const copper = entry.copper
        const loX = Math.max(0, Math.floor((minX - b.minX) / this.stepSize))
        const hiX = Math.min(
          this.nx - 1,
          Math.ceil((maxX - b.minX) / this.stepSize),
        )
        const loY = Math.max(0, Math.floor((minY - b.minY) / this.stepSize))
        const hiY = Math.min(
          this.ny - 1,
          Math.ceil((maxY - b.minY) / this.stepSize),
        )
        const circle =
          !copper.rect && copper.a.x === copper.b.x && copper.a.y === copper.b.y
        const threshold = scene.margin - 1e-8
        for (let y = loY; y <= hiY; y++) {
          const py = this.ys[y],
            dy = py - copper.a.y
          const row = y * this.nx
          for (let x = loX; x <= hiX; x++) {
            const id = x + row
            if (this.blocked[id] || testedBy[id] === copperStamp) continue
            testedBy[id] = copperStamp
            if (circle) {
              const dx = this.xs[x] - copper.a.x
              if (Math.sqrt(dx * dx + dy * dy) - copper.radius < threshold)
                this.blocked[id] = 1
            } else {
              // Reuse the chord's prepared projection; preserve the exact
              // sqrt/subtraction predicate without allocating point objects.
              if (
                copperTooClosePrepared(
                  this.xs[x],
                  py,
                  this.xs[x],
                  py,
                  0,
                  0,
                  0,
                  entry,
                  threshold,
                )
              )
                this.blocked[id] = 1
            }
          }
        }
      }
      for (const copper of scene.copper) {
        copperStamp++
        const entry = copperEntry(copper, scene.margin)
        const r = scene.margin + copper.radius
        this.copperBuckets.addCopper(entry, scene.margin)
        if (copper.rect) {
          const q = copper.rect
          markBox(q.minX - r, q.maxX + r, q.minY - r, q.maxY + r, entry)
          continue
        }
        const span = distance(copper.a, copper.b),
          steps = Math.max(1, Math.ceil(span / this.stepSize))
        for (let i = 0; i <= steps; i++) {
          const p = {
            x: copper.a.x + ((copper.b.x - copper.a.x) * i) / steps,
            y: copper.a.y + ((copper.b.y - copper.a.y) * i) / steps,
          }
          markBox(p.x - r, p.x + r, p.y - r, p.y + r, entry)
        }
      }
      componentIndex = grid?.checkReachability
        ? new GridComponents({ blocked: this.blocked, width: this.nx })
        : undefined
      const bytes =
        (componentIndex?.storageBytes ?? 0) +
        n * 3 +
        this.copperBuckets.storageBytes +
        gridKey.length * 2 +
        [...this.copperBuckets.values()].reduce(
          (sum, bucket) => sum + bucket.length * 8 + 64,
          0,
        ) +
        scene.copper.length * 136
      if (bytes <= maxHardGridBytes) {
        let retained = [...grids.values()].reduce(
          (sum, value) => sum + value.bytes,
          0,
        )
        while (retained + bytes > maxHardGridBytes && grids.size) {
          const oldest = grids.keys().next().value!
          retained -= grids.get(oldest)!.bytes
          grids.delete(oldest)
        }
        cachedGrid = {
          attachments,
          blocked: this.blocked,
          edgeKnown: this.hardEdgeKnown,
          edgeBlocked: this.hardEdgeBlocked,
          buckets: this.copperBuckets,
          bytes,
          components: componentIndex,
        }
        grids.set(gridKey, cachedGrid)
      }
    }
    // A cached raster may have been created by an ordinary single-terminal
    // search. Build this optional index lazily and include it in the cache cap.
    const needsEdgeComponents =
      cachedGrid?.needsEdgeComponents && !cachedGrid.hasEdgeComponents
    if ((grid?.checkReachability && !componentIndex) || needsEdgeComponents) {
      componentIndex = needsEdgeComponents
        ? this.createEdgeComponents()
        : new GridComponents({ blocked: this.blocked, width: this.nx })
      if (cachedGrid) {
        const previousBytes = cachedGrid.components?.storageBytes ?? 0
        cachedGrid.components = componentIndex
        cachedGrid.bytes += componentIndex.storageBytes - previousBytes
        if (needsEdgeComponents) {
          cachedGrid.hasEdgeComponents = true
          cachedGrid.needsEdgeComponents = false
        }
        let retained = [...grids.values()].reduce(
          (sum, value) => sum + value.bytes,
          0,
        )
        while (retained > maxHardGridBytes && grids.size) {
          const oldest = grids.keys().next().value!
          retained -= grids.get(oldest)!.bytes
          grids.delete(oldest)
        }
      }
    }
    this.hardGrid = cachedGrid
    if (this.hasSoftCopper) {
      this.softBuckets = new CopperBuckets(b)
      const softKey = JSON.stringify([
        b.minX,
        b.minY,
        b.maxX,
        b.maxY,
        this.nx,
        this.ny,
        this.stepSize,
        this.softMargin,
        scene.connection.pointsToConnect[0].layer,
      ])
      const softMemo = softGrids.get(scene.input) ?? new Map<string, SoftGrid>()
      softGrids.set(scene.input, softMemo)
      const previous = softMemo.get(softKey)
      const softEntries = new Map<string, CopperEntry>()
      for (const copper of softCopper) {
        if (copper.layer !== scene.connection.pointsToConnect[0].layer) continue
        const key = JSON.stringify([
          copper.a.x,
          copper.a.y,
          copper.b.x,
          copper.b.y,
          copper.radius,
          copper.rect,
          copper.orientedRect,
        ])
        const entry =
          previous?.copper.get(key) ?? copperEntry(copper, this.softMargin)
        this.softBuckets.addCopper(entry, this.softMargin)
        softEntries.set(key, entry)
      }
      const softBytes =
        n * 2 +
        softKey.length * 2 +
        [...softEntries.keys()].reduce(
          (sum, key) => sum + key.length * 2 + 136,
          0,
        )
      // An oversized search cannot replace the cached geometry or its lease.
      // Keep its answers private so the previous cache remains valid and idle.
      const reusable =
        previous && !previous.lease.active && softBytes <= maxSoftGridBytes
          ? previous
          : undefined
      this.softEdgeKnown = reusable?.edgeKnown ?? new Uint8Array(n)
      this.softEdgeBlocked = reusable?.edgeBlocked ?? new Uint8Array(n)
      if (reusable) {
        const invalidateBox = (
          minX: number,
          maxX: number,
          minY: number,
          maxY: number,
        ) => {
          const loX = Math.max(0, Math.floor((minX - b.minX) / this.stepSize))
          const hiX = Math.min(
            this.nx - 1,
            Math.ceil((maxX - b.minX) / this.stepSize),
          )
          const loY = Math.max(0, Math.floor((minY - b.minY) / this.stepSize))
          const hiY = Math.min(
            this.ny - 1,
            Math.ceil((maxY - b.minY) / this.stepSize),
          )
          if (hiX < loX) return
          for (let y = loY; y <= hiY; y++) {
            const offset = y * this.nx
            this.softEdgeKnown.fill(0, offset + loX, offset + hiX + 1)
            this.softEdgeBlocked.fill(0, offset + loX, offset + hiX + 1)
          }
        }
        const invalidate = (entry: CopperEntry) => {
          // Include one grid interval so both endpoints of every affected edge
          // are cleared, including the cached reverse-direction answer.
          const halo = this.stepSize + 1e-9
          if (entry.copper.rect) {
            invalidateBox(
              entry.minX - halo,
              entry.maxX + halo,
              entry.minY - halo,
              entry.maxY + halo,
            )
            return
          }
          // The segment expanded by an axis-aligned square contains its
          // circular clearance halo. Intersect that envelope with each grid
          // row, rather than clearing overlapping sample bounding boxes.
          const radius = entry.copper.radius + this.softMargin + halo
          const loY = Math.max(
            0,
            Math.floor(
              (Math.min(entry.ay, entry.by) - radius - b.minY) / this.stepSize,
            ),
          )
          const hiY = Math.min(
            this.ny - 1,
            Math.ceil(
              (Math.max(entry.ay, entry.by) + radius - b.minY) / this.stepSize,
            ),
          )
          for (let y = loY; y <= hiY; y++) {
            let lo = 0,
              hi = 1
            if (entry.dy === 0) {
              if (Math.abs(this.ys[y] - entry.ay) > radius) continue
            } else {
              const t0 = (this.ys[y] - radius - entry.ay) / entry.dy,
                t1 = (this.ys[y] + radius - entry.ay) / entry.dy
              lo = Math.max(0, Math.min(t0, t1))
              hi = Math.min(1, Math.max(t0, t1))
              if (lo > hi) continue
            }
            const x0 = entry.ax + entry.dx * lo,
              x1 = entry.ax + entry.dx * hi
            const loX = Math.max(
              0,
              Math.floor((Math.min(x0, x1) - radius - b.minX) / this.stepSize),
            )
            const hiX = Math.min(
              this.nx - 1,
              Math.ceil((Math.max(x0, x1) + radius - b.minX) / this.stepSize),
            )
            if (hiX < loX) continue
            const offset = y * this.nx
            this.softEdgeKnown.fill(0, offset + loX, offset + hiX + 1)
            this.softEdgeBlocked.fill(0, offset + loX, offset + hiX + 1)
          }
        }
        for (const [key, entry] of reusable.copper)
          if (!softEntries.has(key)) invalidate(entry)
        for (const [key, entry] of softEntries)
          if (!reusable.copper.has(key)) invalidate(entry)
      }
      if (softBytes <= maxSoftGridBytes) {
        if (previous) softMemo.delete(softKey)
        let retained = [...softMemo.values()].reduce(
          (sum, grid) => sum + grid.bytes,
          0,
        )
        while (retained + softBytes > maxSoftGridBytes && softMemo.size) {
          const oldest = softMemo.keys().next().value!
          retained -= softMemo.get(oldest)!.bytes
          softMemo.delete(oldest)
        }
        this.softMemoLease = { active: true }
        softMemo.set(softKey, {
          edgeKnown: this.softEdgeKnown,
          edgeBlocked: this.softEdgeBlocked,
          copper: softEntries,
          lease: this.softMemoLease,
          bytes: softBytes,
        })
      }
    }
    const attach = (p: Point): Attachment[] => {
      const key = JSON.stringify(p)
      if (attachments.has(key)) return structuredClone(attachments.get(key)!)
      const x = Math.round((p.x - b.minX) / this.stepSize),
        y = Math.round((p.y - b.minY) / this.stepSize)
      const candidates: Array<{ id: number; path: Point[] }> = []
      for (let dy = -4; dy <= 4; dy++)
        for (let dx = -4; dx <= 4; dx++) {
          if (
            x + dx < 0 ||
            x + dx >= this.nx ||
            y + dy < 0 ||
            y + dy >= this.ny
          )
            continue
          const id = x + dx + (y + dy) * this.nx
          if (this.blocked[id]) continue
          for (const path of connectors(p, this.point(id)))
            if (scene.pathVisible(path)) {
              candidates.push({ id, path })
              break
            }
        }
      // Keep a small deterministic alternative set. The nearest node can sit
      // in a grid-isolated pocket even though another exact connector reaches
      // the surrounding free space. Successful nearest-node searches retain
      // their existing route; these alternatives are only used after failure.
      const result = candidates
        .sort((a, b) => length(a.path) - length(b.path) || a.id - b.id)
        .slice(0, 8)
      if (attachments.size >= 128)
        attachments.delete(attachments.keys().next().value!)
      attachments.set(key, structuredClone(result))
      return result
    }
    const distinct = (items: Attachment[]) => {
      const unique = new Map<number, Attachment>()
      for (const a of items.sort((a, b) => length(a.path) - length(b.path)))
        if (!unique.has(a.id)) unique.set(a.id, a)
      return [...unique.values()]
    }
    this.startAttachments = grid?.starts
      ? distinct(
          grid.starts.flatMap((point) =>
            grid.nearestTerminalAttachments
              ? attach(point).slice(0, 1)
              : attach(point),
          ),
        )
      : attach(start)
    this.endAttachments = grid?.ends
      ? distinct(
          ends.flatMap((point) =>
            grid.nearestTerminalAttachments
              ? attach(point).slice(0, 1)
              : attach(point),
          ),
        )
      : attach(end)
    const a = this.startAttachments[0],
      z = this.endAttachments[0]
    if (!a || !z) {
      this.failed = true
      if (this.softMemoLease) this.softMemoLease.active = false
      return
    }
    const components = componentIndex!
    const sameComponent = (starts: Attachment[], ends: Attachment[]) =>
      starts.some((start) =>
        ends.some(
          (end) =>
            components.at(start.id) !== 0 &&
            components.at(start.id) === components.at(end.id),
        ),
      )
    if (
      (grid?.checkReachability || cachedGrid?.hasEdgeComponents) &&
      !sameComponent(this.startAttachments, this.endAttachments)
    ) {
      this.failed = true
      if (this.softMemoLease) this.softMemoLease.active = false
      return
    }
    const forceAlternativeAttachments =
      Boolean(grid?.checkReachability) && !sameComponent([a], [z])
    this.scratchLease = acquireGridScratch(
      scene.input,
      n,
      Number.isFinite(this.maxLength),
    )
    const scratch = this.scratchLease.scratch
    this.heap = scratch.heap
    this.best = scratch.best
    this.parent = scratch.parent
    this.travel = Number.isFinite(this.maxLength) ? scratch.travel : undefined
    this.startPath = a.path
    this.endPath = z.path.toReversed()
    this.goal = z.id
    this.best[a.id] = 0
    // Every discovered cell writes its parent; only the root needs a sentinel.
    this.parent[a.id] = -1
    if (this.travel) this.travel[a.id] = length(a.path)
    if (this.lengthFrontier)
      this.lengthFrontier.add(
        a.id,
        0,
        length(a.path),
        this.heuristic(start),
        undefined,
        a.path,
      )
    else this.heap.push(a.id, 0, this.heuristic(start))
    if (
      forceAlternativeAttachments ||
      grid?.allTerminalAttachments ||
      grid?.starts ||
      grid?.ends
    )
      this.retryAttachments()
  }
  private retryAttachments() {
    if (
      this.alternateAttachments ||
      (this.startAttachments.length <= 1 && this.endAttachments.length <= 1)
    )
      return false
    this.alternateAttachments = true
    // The search keeps its active scratch and cache leases. Reset only its own
    // numeric search state, with no occupancy rebuild or new grid allocation.
    this.heap.clear()
    this.lengthFrontier?.clear()
    this.best.fill(Infinity)
    for (const attachment of this.startAttachments) {
      const travelled = length(attachment.path)
      if (travelled > this.maxLength + 1e-8) continue
      const cost = travelled / this.stepSize
      this.best[attachment.id] = cost
      this.parent[attachment.id] = -1
      if (this.travel) this.travel[attachment.id] = travelled
      this.rootPaths.set(attachment.id, attachment.path)
      if (this.lengthFrontier)
        this.lengthFrontier.add(
          attachment.id,
          cost,
          travelled,
          this.heuristic(this.point(attachment.id)),
          undefined,
          attachment.path,
        )
      else
        this.heap.push(
          attachment.id,
          cost,
          cost + this.heuristic(this.point(attachment.id)),
        )
    }
    for (const attachment of this.endAttachments)
      this.goalPaths.set(attachment.id, attachment.path.toReversed())
    return true
  }
  private pathTo(id: number, endPath: Point[], label?: LengthSearchLabel) {
    if (label) {
      const path: Point[] = []
      let root = label
      for (
        let current: LengthSearchLabel | undefined = label;
        current;
        current = current.parent
      ) {
        root = current
        path.push(this.point(current.node))
      }
      return simplify([
        ...root.rootPath!,
        ...path.reverse().slice(1),
        ...endPath.slice(1),
      ])
    }
    const path: Point[] = []
    let root = id
    for (let current = id; current >= 0; current = this.parent[current]) {
      root = current
      path.push(this.point(current))
    }
    return simplify([
      ...(this.alternateAttachments
        ? this.rootPaths.get(root)!
        : this.startPath),
      ...path.reverse().slice(1),
      ...endPath.slice(1),
    ])
  }
  private finish(path: Point[]) {
    this.result = path
    this.solved = true
    if (this.softMemoLease) this.softMemoLease.active = false
    this.scratchLease?.release()
    this.lengthFrontier?.clear()
  }
  private edgeClear(
    fromX: number,
    fromY: number,
    toX: number,
    toY: number,
    buckets: CopperBuckets | undefined,
    margin = this.scene.margin,
  ): boolean {
    if (!buckets) return true
    const minX = Math.min(fromX, toX),
      maxX = Math.max(fromX, toX)
    const minY = Math.min(fromY, toY),
      maxY = Math.max(fromY, toY)
    const dx = toX - fromX,
      dy = toY - fromY,
      denominator = dx * dx + dy * dy
    const threshold = margin - 1e-8
    const endX = Math.floor(maxX),
      endY = Math.floor(maxY)
    for (let x = Math.floor(minX); x <= endX; x++) {
      for (let y = Math.floor(minY); y <= endY; y++) {
        const bucket = buckets.get(x, y)
        if (!bucket) continue
        for (let i = 0; i < bucket.length; i++) {
          const entry = bucket[i]
          if (
            entry.minX > maxX ||
            entry.maxX < minX ||
            entry.minY > maxY ||
            entry.maxY < minY
          )
            continue
          if (
            copperTooClosePrepared(
              fromX,
              fromY,
              toX,
              toY,
              dx,
              dy,
              denominator,
              entry,
              threshold,
            )
          )
            return false
        }
      }
    }
    return true
  }
  private heuristic(point: Point) {
    const dx =
      Math.max(
        this.goalBounds.minX - point.x,
        point.x - this.goalBounds.maxX,
        0,
      ) / this.stepSize
    const dy =
      Math.max(
        this.goalBounds.minY - point.y,
        point.y - this.goalBounds.maxY,
        0,
      ) / this.stepSize
    return Math.max(dx, dy) + (Math.SQRT2 - 1) * Math.min(dx, dy)
  }
  /** Stop an abandoned search before handing its memo to the next search.
   * Completed route results remain readable and unchanged. */
  cancel() {
    if (!this.solved) {
      this.failed = true
      if (this.hardGrid && this.expanded > 0)
        this.hardGrid.needsEdgeComponents = true
    }
    if (this.softMemoLease) this.softMemoLease.active = false
    this.scratchLease?.release()
    this.lengthFrontier?.clear()
  }
  step() {
    const {
      heap,
      lengthFrontier,
      best,
      parent,
      blocked,
      nx,
      ny,
      xs,
      ys,
      hx,
      hy,
      history,
      travel,
      stepSize,
      maxLength,
      penalty,
      hasSoftCopper,
      softEdgeKnown,
      softEdgeBlocked,
      hardEdgeKnown,
      hardEdgeBlocked,
      softBuckets,
      copperBuckets,
      softMargin,
    } = this
    const bounds = this.scene.input.bounds
    const edge =
      this.scene.width / 2 + (this.scene.input.minBoardEdgeClearance ?? 0)
    const minX = bounds.minX + edge,
      maxX = bounds.maxX - edge
    const minY = bounds.minY + edge,
      maxY = bounds.maxY - edge
    for (let batch = 0; batch < 500 && !this.failed && !this.solved; batch++) {
      if (!(lengthFrontier?.length ?? heap.length)) {
        if (this.attachmentResult) {
          this.finish(this.attachmentResult.path)
          return
        }
        if (this.retryAttachments()) continue
        this.failed = true
        if (this.softMemoLease) this.softMemoLease.active = false
        this.scratchLease?.release()
        this.lengthFrontier?.clear()
        return
      }
      const currentLabel = lengthFrontier?.pop()
      if (lengthFrontier && !currentLabel) continue
      if (!lengthFrontier) heap.pop()
      const curId = currentLabel?.node ?? heap.id,
        curG = currentLabel?.cost ?? heap.g
      if (!lengthFrontier && curG !== best[curId]) continue
      this.expanded++
      if (
        this.attachmentResult &&
        curG + this.heuristic(this.point(curId)) >= this.attachmentResult.score
      ) {
        this.finish(this.attachmentResult.path)
        return
      }
      const endPath = this.alternateAttachments
        ? this.goalPaths.get(curId)
        : curId === this.goal
          ? this.endPath
          : undefined
      if (endPath) {
        const result = this.pathTo(curId, endPath, currentLabel)
        if (
          length(result) > maxLength + 1e-8 ||
          !this.scene.pathVisible(result)
        ) {
          if (!this.alternateAttachments && !lengthFrontier) {
            if (this.retryAttachments()) continue
            this.failed = true
            if (this.softMemoLease) this.softMemoLease.active = false
            this.scratchLease?.release()
            this.lengthFrontier?.clear()
            return
          }
        } else if (this.alternateAttachments) {
          const score = curG + length(endPath) / stepSize
          if (!this.attachmentResult || score < this.attachmentResult.score)
            this.attachmentResult = { score, path: result }
        } else {
          this.finish(result)
          return
        }
      }
      const x = curId % nx,
        y = Math.floor(curId / nx)
      for (const { dx, dy, offset, cost, bit, reverse } of this.neighbors) {
        if (x + dx < 0 || x + dx >= nx || y + dy < 0 || y + dy >= ny) continue
        const id = curId + offset
        if (blocked[id]) continue
        // Occupancy of an orthogonal neighbor does not prove that this
        // diagonal intersects copper, especially around circular via barrels.
        // The exact continuous edge check below decides every diagonal.
        // With nonnegative occupancy cost, this is a lower bound on g.
        // An edge that cannot improve the route needs no geometry checks.
        // Keep the addition order used by g below to preserve tie decisions.
        const minimumG = curG + cost + 0 + (history?.[id] ?? 0)
        if (!lengthFrontier && penalty >= 0 && minimumG >= best[id] - 1e-10)
          continue
        const goalDx = hx[x + dx],
          goalDy = hy[y + dy]
        const heuristic =
          Math.max(goalDx, goalDy) + (Math.SQRT2 - 1) * Math.min(goalDx, goalDy)
        const travelled =
          (currentLabel?.travelled ?? travel?.[curId] ?? 0) + cost * stepSize
        if (travel && travelled + heuristic * stepSize > maxLength + 1e-8)
          continue
        if (
          lengthFrontier &&
          penalty >= 0 &&
          lengthFrontier.dominated(id, minimumG, travelled)
        )
          continue
        const px = xs[x + dx],
          py = ys[y + dy]
        if (px < minX || px > maxX || py < minY || py > maxY) continue
        // Penalize continuous edges, not just occupied vertices: diagonal
        // crossings can occur between clear cells. Use physical clearance
        // so tightly packed but legal parallel lanes remain available.
        let softCost = 0
        if (hasSoftCopper) {
          if (!(softEdgeKnown[curId] & bit)) {
            softEdgeKnown[curId] |= bit
            softEdgeKnown[id] |= reverse
            if (
              !this.edgeClear(xs[x], ys[y], px, py, softBuckets!, softMargin)
            ) {
              softEdgeBlocked[curId] |= bit
              softEdgeBlocked[id] |= reverse
            }
          }
          softCost = softEdgeBlocked[curId] & bit ? penalty : 0
        }
        const g = curG + cost + softCost + (history?.[id] ?? 0)
        if (
          lengthFrontier
            ? lengthFrontier.dominated(id, g, travelled)
            : g >= best[id] - 1e-10
        )
          continue
        if (!(hardEdgeKnown[curId] & bit)) {
          hardEdgeKnown[curId] |= bit
          hardEdgeKnown[id] |= reverse
          if (
            (this.scene.input.outline?.length &&
              !this.scene.boardEdgeIsClear(
                { x: xs[x], y: ys[y] },
                { x: px, y: py },
              )) ||
            !this.edgeClear(xs[x], ys[y], px, py, copperBuckets)
          ) {
            hardEdgeBlocked[curId] |= bit
            hardEdgeBlocked[id] |= reverse
          }
        }
        if (hardEdgeBlocked[curId] & bit) continue
        if (lengthFrontier)
          lengthFrontier.add(id, g, travelled, heuristic, currentLabel)
        else {
          best[id] = g
          if (travel) travel[id] = travelled
          parent[id] = curId
          heap.push(id, g, g + heuristic)
        }
      }
    }
  }
}

