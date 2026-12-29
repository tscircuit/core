import { expect, test } from "bun:test"
import { getSimpleRouteJsonFromCircuitJson } from "lib/utils/autorouting/getSimpleRouteJsonFromCircuitJson"
import { getCopperPourTerminalsFixture } from "tests/repros/fixtures/copper-pour-terminals.fixture"

test("fresh routing matches removing imported root copper before conversion", async () => {
  const circuit = await getCopperPourTerminalsFixture({ bridge: true })
  const circuitJson = structuredClone(circuit.getCircuitJson())
  // The imported fill joins A to B, and the old route joins B to C.
  for (const element of circuitJson) {
    if (element.type === "pcb_trace" || element.type === "pcb_copper_pour") {
      delete element.subcircuit_id
    }
  }
  const trace = circuit.db.pcb_trace.list()[0]!
  const net = circuit.db.source_net.getWhere({ name: "GND" })!
  circuitJson.push({
    type: "pcb_via",
    pcb_via_id: "pcb_via_imported",
    pcb_trace_id: trace.pcb_trace_id,
    x: 2,
    y: 0,
    hole_diameter: 0.3,
    outer_diameter: 0.6,
    layers: ["top", "bottom"],
    from_layer: "top",
    to_layer: "bottom",
  })
  const original = structuredClone(circuitJson)
  const retained = getSimpleRouteJsonFromCircuitJson({ circuitJson })
  const retainedGround = retained.simpleRouteJson.connections.find(
    (connection) => connection.name === net.source_net_id,
  )!
  expect(retainedGround.externallyConnectedPointIds).toEqual([
    circuit.db.pcb_port.list().map((port) => port.pcb_port_id),
  ])
  const retainedPad = retained.simpleRouteJson.obstacles.find(
    (obstacle) => obstacle.circuitJsonMetadata?.pcb_smtpad_id,
  )!
  expect(retainedPad.connectedTo).toContain("pcb_via_imported")
  expect(retainedPad.connectedTo).toContain(trace.pcb_trace_id)

  const fresh = getSimpleRouteJsonFromCircuitJson({
    circuitJson,
    ignoreExistingTopLevelPcbRouteState: true,
  })
  const stripped = getSimpleRouteJsonFromCircuitJson({
    circuitJson: circuitJson.filter(
      (element) =>
        element.type !== "pcb_trace" &&
        element.type !== "pcb_via" &&
        element.type !== "pcb_copper_pour",
    ),
  })
  const ground = fresh.simpleRouteJson.connections.find(
    (connection) => connection.name === net.source_net_id,
  )!
  expect(ground.pointsToConnect).toHaveLength(3)
  expect(ground.externallyConnectedPointIds).toBeUndefined()
  const obstacleIds = fresh.simpleRouteJson.obstacles.flatMap(
    (obstacle) => obstacle.connectedTo,
  )
  for (const id of [trace.pcb_trace_id, "pcb_via_imported"]) {
    expect(fresh.connMap.getNetConnectedToId(id)).toBeUndefined()
    expect(obstacleIds).not.toContain(id)
  }
  expect(fresh.simpleRouteJson).toEqual(stripped.simpleRouteJson)
  expect(circuitJson).toEqual(original)
})
