import { strict as assert } from "node:assert"
import { existsSync, readFileSync } from "node:fs"
import { join } from "node:path"
import {
  validateOriginalEndpointConnectivity,
  validateRoutedCopperDrc,
} from "@tscircuit/fanout-solver"
import type { AnyCircuitElement } from "circuit-json"

type RoutingInput = Parameters<
  typeof validateOriginalEndpointConnectivity
>[0]["inputSrj"]
type RoutedTrace = NonNullable<RoutingInput["traces"]>[number]
type CopperPoint = (string | number | undefined)[]

const [sample, outputDirectory] = process.argv.slice(2)

function read<T>(name: string): T {
  return JSON.parse(
    readFileSync(join(outputDirectory, sample, `${name}.json`), "utf8"),
  )
}

function checkCopper(inputSrj: RoutingInput, traces: RoutedTrace[]): void {
  const routedSrj = { ...inputSrj, traces }
  const connectivity = validateOriginalEndpointConnectivity({
    inputSrj,
    routedSrj,
  })
  assert.ok(connectivity.valid, JSON.stringify(connectivity.issues[0]))
  assert.equal(
    connectivity.connectedConnectionCount,
    inputSrj.connections.length,
  )
  const clearance = inputSrj.minTraceToPadEdgeClearance
  assert.ok(clearance !== undefined)
  const drc = validateRoutedCopperDrc({ inputSrj, routedSrj, clearance })
  assert.ok(drc.valid, JSON.stringify(drc.issues[0]))
}

// Core adds port metadata on export. Compare the physical route in order.
function copper(trace: RoutedTrace): CopperPoint[] {
  return trace.route.map((p) => {
    if (p.route_type === "wire") return [p.x, p.y, p.layer, p.width]
    if (p.route_type === "via")
      return [
        p.x,
        p.y,
        p.from_layer,
        p.to_layer,
        p.via_diameter,
        p.via_hole_diameter,
      ]
    throw new Error("Unexpected segment in two-layer bus")
  })
}

const banks = read<RoutingInput>("stage-1-input")
const remaining = read<RoutingInput>("stage-2-input")
const lanes = remaining.traces
assert.ok(lanes)
assert.equal(lanes.length, banks.connections.length)
const byName = new Map(lanes.map((trace) => [trace.connection_name, trace]))
for (const { name } of banks.connections) {
  const lane = byName.get(name)
  assert.ok(lane, name)
  assert.ok("isFixed" in lane && lane.isFixed === true, name)
  assert.equal(lane.route.filter((p) => p.route_type === "via").length, 2, name)
}
checkCopper(banks, lanes)
console.log({ sample, busLanes: lanes.length, busClearanceIssues: 0 })
assert.ok(
  existsSync(join(outputDirectory, sample, "board.json")),
  "Core did not export a final board",
)
const board = read<AnyCircuitElement[]>("board")
const errors = board.filter((e) => e.type.endsWith("_error"))
assert.equal(errors.length, 0, JSON.stringify(errors[0]))

// Recheck actual exported copper against both original requests. No
// preloaded trace can stand in for a missing connection in the final PCB.
const inputSrj = {
  ...remaining,
  traces: [],
  connections: [...banks.connections, ...remaining.connections],
}
const requests = new Set(inputSrj.connections.map((c) => c.name))
assert.equal(
  requests.size,
  inputSrj.connections.length,
  "Repeated routing request",
)
const traces = board
  .filter((e) => e.type === "pcb_trace")
  .map((trace) => {
    if (
      !("connection_name" in trace) ||
      typeof trace.connection_name !== "string"
    )
      throw new Error(`Missing owner for ${trace.pcb_trace_id}`)
    const route = trace.route.filter(
      (point) => point.route_type === "wire" || point.route_type === "via",
    )
    assert.equal(
      route.length,
      trace.route.length,
      "Unsupported PCB route segment",
    )
    return { ...trace, route, connection_name: trace.connection_name }
  })
assert.equal(new Set(traces.map((t) => t.pcb_trace_id)).size, traces.length)
const drills = new Set<string>()
const exportedLanes = new Set<string>()
for (const trace of traces) {
  const name = trace.connection_name
  assert.ok(requests.has(name), `Unexpected routed connection ${name}`)
  const lane = byName.get(name)
  if (lane) {
    assert.ok(!exportedLanes.has(name), `Duplicate bus lane ${name}`)
    assert.deepEqual(copper(trace), copper(lane), name)
    exportedLanes.add(name)
  }
  for (const point of trace.route) {
    if (point.route_type !== "via") continue
    const site = JSON.stringify([point.x, point.y])
    assert.ok(!drills.has(site), `Duplicate drill at ${site}`)
    drills.add(site)
  }
}
assert.equal(exportedLanes.size, lanes.length, "Missing exported bus lanes")
checkCopper(inputSrj, traces)
console.log({
  sample,
  ordinary: remaining.connections.length,
  connected: inputSrj.connections.length,
  traces: traces.length,
  drills: drills.size,
  errors: errors.length,
  clearanceIssues: 0,
})
