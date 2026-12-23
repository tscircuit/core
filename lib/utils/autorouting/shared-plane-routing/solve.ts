import {
  alignCoupledCarriers,
  assertMatchedCarriers,
  routeCoupledCarriers,
  trimCoupledCarriers,
} from "@tscircuit/bus-lanes-solver"
import {
  NegotiatedRoutingSolver,
  prepareGrid,
  terminalAccess,
} from "@tscircuit/capacity-autorouter"
import {
  getCopperLayerNames,
  lostDrillAccess,
  reserveSharedDrillAccess,
} from "@tscircuit/fanout-solver"
import { getBusLanesInputFromSrj } from "../get-bus-lanes-input-from-srj"
import type { SimplifiedPcbTrace } from "../SimpleRouteJson"
import { getProblem, withCarriers } from "./make-problem"
import { collectRequests, type Request } from "./terminals"
import { exportBranches } from "./export-branches"

export function* routeSharedPlane(
  request: Request,
): Generator<string, SimplifiedPcbTrace[][]> {
  const { input, phases } = request
  const groups = collectRequests(request)
  const allLayers = getCopperLayerNames(input.layerCount)
  const base = getProblem({ request, groups, allLayers })
  const stage = phases.findIndex((p) => p.srj.differentialPairs?.length)
  const bus = getBusLanesInputFromSrj(phases[stage].srj)
  const rails = new Set(
    bus.differentialPairs!.flatMap((p) => p.connectionNames),
  )
  // A global surface permission also opts into native pad-layer routing.
  // Keep the user's bus-level intent when it already excludes every plane.
  const railsNeedingLimits = new Set(rails)
  const signalLayers = base.board.layers
  for (const { allowedLayers, connectionNames } of bus.buses ?? []) {
    if (!allowedLayers) continue
    if (allowedLayers.some((layer) => !signalLayers.includes(layer))) continue
    for (const name of connectionNames) railsNeedingLimits.delete(name)
  }
  if (railsNeedingLimits.size) bus.allowedLayers = signalLayers
  // The pour is generated around through vias after routing. Its layer
  // is already excluded from every carrier's allowed signal layers.
  bus.obstacles = bus.obstacles.filter((obstacle) => !obstacle.isCopperPour)
  const launching = new Set(
    groups
      .filter((g) => g.requests.some((r) => rails.has(r.connection.name)))
      .flatMap((g) => g.pins.map((p) => p.id)),
  )
  const grid = prepareGrid(base)
  const original = terminalAccess(grid)
  const reserved = reserveSharedDrillAccess({ choices: original, launching })
  let paths
  // Every retry removes at least one site from the launch domain.
  while (true) {
    yield "Reserving differential corridors"
    paths = yield* routeCoupledCarriers(
      bus,
      [...reserved].map((q) => grid.drillPoint(q)),
    )
    const trial = withCarriers({ base, groups, request, paths })
    const remaining = terminalAccess(prepareGrid(trial))
    const lost = lostDrillAccess({ original, remaining, reserved })
    if (!lost.size) break
    for (const site of lost) reserved.add(site)
  }
  const pitch = grid.pitch
  paths = alignCoupledCarriers({ input: bus, paths, pitch })
  const problem = withCarriers({ base, groups, request, paths })
  const solver = new NegotiatedRoutingSolver(problem)
  while (!solver.solved && !solver.failed) {
    solver.step()
    yield "Negotiating clearance"
  }
  if (solver.failed) throw Error(solver.error!)
  const output = exportBranches({
    grid: solver.grid,
    groups,
    allLayers,
    request,
  })
  const tuned = trimCoupledCarriers({
    input: bus,
    paths,
    copper: output.flat(),
  })
  output[stage].push(...tuned)
  assertMatchedCarriers(bus, output[stage])
  return output
}
