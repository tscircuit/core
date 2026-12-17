import { expect, test } from "bun:test"
import { getSimpleRouteJsonFromCircuitJson } from "lib/utils/autorouting/getSimpleRouteJsonFromCircuitJson"
import part from "tests/fixtures/assets/usb-c-C165948.circuit.json"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("USB-C data ties stay direct and only the two receiver traces form a pair", async () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <board
      width={28}
      height={14}
      schematicDisabled
      routingDisabled
      partsEngine={{
        findPart: async () => ({}),
        fetchPartCircuitJson: async () => part as any,
      }}
    >
      <connector
        name="J1"
        standard="usb_c"
        supplierPartNumbers={{ jlcpcb: ["C165948"] }}
        pcbX={-8}
        pcbRotation={-90}
      />
      <differentialpair
        positiveConnection="J1.DP2"
        negativeConnection="J1.DM2"
      />
      <chip name="U1" doNotPlace footprint="soic8" pcbX={8} />
      <differentialpair
        positiveConnection="U1.pin3"
        negativeConnection="U1.pin2"
      />
      <trace from="J1.DP1" to="J1.DP2" />
      <trace from="J1.DM1" to="J1.DM2" />
      <trace from="J1.DP2" to="U1.pin3" />
      <trace from="J1.DM2" to="U1.pin2" />
    </board>,
  )
  await circuit.renderUntilSettled()
  const [dpTie, dmTie, dp, dm] = circuit.db.source_trace.list()
  const live = getSimpleRouteJsonFromCircuitJson({
    db: circuit.db,
    subcircuitComponent: circuit.firstChild!,
  }).simpleRouteJson
  const restored = getSimpleRouteJsonFromCircuitJson({
    circuitJson: JSON.parse(JSON.stringify(circuit.getCircuitJson())),
  }).simpleRouteJson
  expect(circuit.db.source_bus.list()).toMatchObject([
    {
      source_trace_ids: [dp!.source_trace_id, dm!.source_trace_id],
      differential_pair: {
        positive_source_trace_id: dp!.source_trace_id,
        negative_source_trace_id: dm!.source_trace_id,
      },
    },
  ])
  for (const srj of [live, restored]) {
    expect(srj.connections).toHaveLength(4)
    for (const trace of [dpTie!, dmTie!, dp!, dm!]) {
      const connection = srj.connections.find(
        (c) => c.name === trace.source_trace_id,
      )!
      expect(connection.pointsToConnect).toHaveLength(2)
      const ids = trace.connected_source_port_ids.map(
        (source_port_id) =>
          circuit.db.pcb_port.getWhere({ source_port_id })!.pcb_port_id,
      )
      expect(connection.path).toEqual(ids)
      expect(connection.pointsToConnect.map((p) => p.pointId)).toEqual(ids)
    }
    expect(srj.differentialPairs).toMatchObject([
      {
        connectionNames: [dp!.source_trace_id, dm!.source_trace_id],
      },
    ])
  }
})
