import { expect, test } from "bun:test"
import { getSimpleRouteJsonFromCircuitJson } from "lib/utils/autorouting/getSimpleRouteJsonFromCircuitJson"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("a selector follows a contact tie without moving the external path", () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <board width={24} height={14} routingDisabled schematicDisabled>
      <chip
        name="J1"
        footprint="soic8"
        pcbX={-6}
        externallyConnectedPins={[
          ["DP1", "DP2"],
          ["DN1", "DN2"],
        ]}
        pinLabels={{ pin1: "DP1", pin2: "DN1", pin3: "DP2", pin4: "DN2" }}
      />
      <differentialpair
        positiveConnection="J1.DP2"
        negativeConnection="J1.DN2"
      />
      <chip name="U1" footprint="soic8" pcbX={6} />
      <differentialpair
        positiveConnection="U1.pin1"
        negativeConnection="U1.pin2"
      />
      <trace from="J1.DP1" to="U1.pin1" />
      <trace from="J1.DN1" to="U1.pin2" />
    </board>,
  )
  circuit.render()
  const live = getSimpleRouteJsonFromCircuitJson({
    db: circuit.db,
    subcircuitComponent: circuit.firstChild!,
  }).simpleRouteJson
  const restored = getSimpleRouteJsonFromCircuitJson({
    circuitJson: JSON.parse(JSON.stringify(circuit.getCircuitJson())),
  }).simpleRouteJson
  const connectionNames = ["source_trace_2", "source_trace_3"]
  expect(circuit.db.source_bus.list()).toMatchObject([
    {
      source_trace_ids: connectionNames,
      differential_pair: {
        positive_source_trace_id: "source_trace_2",
        negative_source_trace_id: "source_trace_3",
      },
    },
  ])
  expect(live.differentialPairs).toMatchObject([{ connectionNames }])
  expect(live.connections).toMatchObject([
    { name: "source_trace_0", path: ["pcb_port_0", "pcb_port_2"] },
    { name: "source_trace_1", path: ["pcb_port_1", "pcb_port_3"] },
    { name: "source_trace_2", path: ["pcb_port_0", "pcb_port_8"] },
    { name: "source_trace_3", path: ["pcb_port_1", "pcb_port_9"] },
  ])
  expect(
    live.connections.map((c) =>
      c.pointsToConnect.map((point) => point.pointId),
    ),
  ).toEqual(live.connections.map((c) => c.path ?? []))
  expect(restored.connections).toEqual(live.connections)
  expect(restored.differentialPairs).toEqual(live.differentialPairs)
})
