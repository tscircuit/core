import { expect, test } from "bun:test"
import type { AnyCircuitElement, PcbTrace } from "circuit-json"
import { getSimpleRouteJsonFromCircuitJson } from "lib/utils/autorouting/getSimpleRouteJsonFromCircuitJson"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("ignoreExistingTopLevelPcbRouteState omits unowned top-level traces while retaining component-owned footprint copper", async () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <board width="20mm" height="12mm" routingDisabled schematicDisabled>
      <net name="GND" />
      <solderjumper
        name="JP1"
        footprint="solderjumper2_bridged12"
        bridgedPins={[["1", "2"]]}
        pcbX={0}
        pcbY={3}
      />
      <testpoint
        name="TP1"
        footprintVariant="pad"
        pcbX={-6}
        pcbY={-2}
        padDiameter={1}
      />
      <testpoint
        name="TP2"
        footprintVariant="pad"
        pcbX={6}
        pcbY={-2}
        padDiameter={1}
      />
      <trace from="TP1.pin1" to="net.GND" />
      <trace from="TP2.pin1" to="net.GND" />
      <copperpour
        connectsTo="net.GND"
        layer="top"
        outline={[
          { x: -8, y: -4 },
          { x: -3, y: -4 },
          { x: -3, y: 0 },
          { x: -8, y: 0 },
        ]}
      />
      <copperpour
        connectsTo="net.GND"
        layer="top"
        outline={[
          { x: 3, y: -4 },
          { x: 8, y: -4 },
          { x: 8, y: 0 },
          { x: 3, y: 0 },
        ]}
      />
    </board>,
  )
  await circuit.renderUntilSettled()

  const baseCircuitJson = circuit.getCircuitJson()
  const bridgeTrace = baseCircuitJson.find(
    (element): element is PcbTrace =>
      element.type === "pcb_trace" &&
      !element.source_trace_id &&
      Boolean(element.pcb_component_id),
  )
  expect(bridgeTrace).toBeDefined()

  const unownedDiagonalArcTrace: PcbTrace = {
    type: "pcb_trace",
    pcb_trace_id: "pcb_trace_imported_unowned_arc",
    route: [
      { route_type: "wire", x: -2, y: -1, width: 0.2, layer: "top" },
      { route_type: "wire", x: -1, y: 0.5, width: 0.2, layer: "top" },
    ],
  }

  const unownedOrthogonalBridgeTrace: PcbTrace = {
    type: "pcb_trace",
    pcb_trace_id: "pcb_trace_imported_unowned_ortho",
    route: [
      { route_type: "wire", x: -4, y: -2, width: 0.2, layer: "top" },
      { route_type: "wire", x: 4, y: -2, width: 0.2, layer: "top" },
    ],
  }

  // Simulate imported Circuit JSON where component-owned footprint copper may
  // lack subcircuit_id alongside unowned top-level traces.
  const importedCircuitJson: AnyCircuitElement[] = [
    ...baseCircuitJson.map((element) =>
      element.type === "pcb_trace" &&
      element.pcb_trace_id === bridgeTrace!.pcb_trace_id
        ? { ...element, subcircuit_id: undefined }
        : element,
    ),
    unownedDiagonalArcTrace,
    unownedOrthogonalBridgeTrace,
  ]

  const { simpleRouteJson } = getSimpleRouteJsonFromCircuitJson({
    circuitJson: importedCircuitJson,
    ignoreExistingTopLevelPcbRouteState: true,
  })

  // Neither unowned top-level trace leaks into SRJ obstacles or traces.
  expect(simpleRouteJson.traces).toBeUndefined()
  const obstacleConnectedIds = new Set(
    simpleRouteJson.obstacles.flatMap((obstacle) => obstacle.connectedTo),
  )
  expect(obstacleConnectedIds.has(unownedDiagonalArcTrace.pcb_trace_id)).toBe(
    false,
  )
  expect(
    obstacleConnectedIds.has(unownedOrthogonalBridgeTrace.pcb_trace_id),
  ).toBe(false)

  // The ignored unowned orthogonal trace must not join disconnected GND pours.
  const gndConnection = simpleRouteJson.connections.find(
    (connection) => connection.pointsToConnect.length === 2,
  )
  expect(gndConnection).toBeDefined()
  expect(gndConnection!.externallyConnectedPointIds).toBeUndefined()

  // Component-owned footprint copper (solder-jumper bridge) is retained.
  const retainedBridgeObstacles = simpleRouteJson.obstacles.filter(
    (obstacle) =>
      obstacle.componentId === bridgeTrace!.pcb_component_id &&
      obstacle.connectedTo.includes(bridgeTrace!.pcb_trace_id),
  )
  expect(retainedBridgeObstacles.length).toBeGreaterThan(0)

  // Without ignoreExistingTopLevelPcbRouteState, orthogonal unowned traces
  // keep their existing obstacle behavior.
  const retainedByDefault = getSimpleRouteJsonFromCircuitJson({
    circuitJson: importedCircuitJson.filter(
      (element) =>
        !(
          element.type === "pcb_trace" &&
          element.pcb_trace_id === unownedDiagonalArcTrace.pcb_trace_id
        ),
    ),
  }).simpleRouteJson
  expect(
    retainedByDefault.obstacles.some((obstacle) =>
      obstacle.connectedTo.includes(unownedOrthogonalBridgeTrace.pcb_trace_id),
    ),
  ).toBe(true)
})
