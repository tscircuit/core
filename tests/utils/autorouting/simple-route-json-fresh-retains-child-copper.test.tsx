import { expect, test } from "bun:test"
import { su } from "@tscircuit/circuit-json-util"
import { getSimpleRouteJsonFromCircuitJson } from "lib/utils/autorouting/getSimpleRouteJsonFromCircuitJson"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("fresh board routing retains child copper and fixed footprint obstacles", async () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <board width={20} height={12} routingDisabled>
      <solderjumper name="JP1" footprint="solderjumper2_bridged12" pcbY={4} />
      <subcircuit name="MODULE">
        <net name="GND" />
        <testpoint name="A" footprintVariant="pad" pcbX={-3} padDiameter={1} />
        <testpoint name="B" footprintVariant="pad" pcbX={3} padDiameter={1} />
        <trace from="A.pin1" to="net.GND" />
        <trace from="B.pin1" to="net.GND" />
        <trace from="A.pin1" to="B.pin1" pcbStraightLine />
        <via
          name="V1"
          pcbX={0}
          pcbY={-2}
          fromLayer="top"
          toLayer="bottom"
          holeDiameter={0.3}
          outerDiameter={0.6}
          connectsTo="net.GND"
        />
        <copperpour connectsTo="net.GND" layer="top" />
      </subcircuit>
    </board>,
  )
  await circuit.renderUntilSettled()
  const db = su(structuredClone(circuit.getCircuitJson()))
  const bridge = db.pcb_trace.list().find((trace) => trace.pcb_component_id)!
  delete bridge.subcircuit_id
  const child = db.source_group.getWhere({ name: "MODULE" })!
  const route = db.pcb_trace.getWhere({ subcircuit_id: child.subcircuit_id })!
  const via = db.pcb_via.getWhere({ subcircuit_id: child.subcircuit_id })!
  const { simpleRouteJson } = getSimpleRouteJsonFromCircuitJson({
    db,
    ignoreExistingTopLevelPcbRouteState: true,
  })
  expect(simpleRouteJson.traces?.map((trace) => trace.pcb_trace_id)).toEqual([
    route.pcb_trace_id,
  ])
  expect(
    simpleRouteJson.obstacles.flatMap((obstacle) => obstacle.connectedTo),
  ).toContain(bridge.pcb_trace_id)
  expect(
    simpleRouteJson.obstacles.map(
      (obstacle) => obstacle.circuitJsonMetadata?.pcb_via_id,
    ),
  ).toContain(via.pcb_via_id)
  const ground = simpleRouteJson.connections[0]!
  expect(ground.pointsToConnect).toHaveLength(2)
  expect(ground.externallyConnectedPointIds).toEqual([
    ground.pointsToConnect.map((point) => point.pointId!),
  ])
  expect(simpleRouteJson).toEqual(
    getSimpleRouteJsonFromCircuitJson({ db }).simpleRouteJson,
  )
})
