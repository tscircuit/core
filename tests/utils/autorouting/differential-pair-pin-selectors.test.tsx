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

test("an unused component's declared pair needs no external wiring", () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <board width={24} height={14} routingDisabled schematicDisabled>
      <chip
        name="J1"
        footprint="soic8"
        pinLabels={{ pin1: "DP2", pin2: "DN2" }}
      />
      <differentialpair
        positiveConnection="J1.DP2"
        negativeConnection="J1.DN2"
      />
      <trace from="J1.pin3" to="J1.DP2" />
      <trace from="J1.pin4" to="J1.DN2" />
      <chip name="U1" footprint="soic8" pcbX={7} />
      <differentialpair
        positiveConnection="U1.pin1"
        negativeConnection="U1.pin2"
      />
    </board>,
  )
  circuit.render()
  expect(circuit.db.source_property_ignored_warning.list()).toEqual([])
  expect(circuit.db.source_bus.list()).toEqual([])
  const { simpleRouteJson } = getSimpleRouteJsonFromCircuitJson({
    db: circuit.db,
    subcircuitComponent: circuit.firstChild!,
  })
  expect(simpleRouteJson.differentialPairs).toBeUndefined()
})

test("a third external terminal warns even when the selected contact has a local tie", () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <board width={24} height={14} routingDisabled schematicDisabled>
      <chip name="J1" footprint="soic8" pcbX={-7} />
      <differentialpair
        positiveConnection=".J1 > .pin1"
        negativeConnection=".J1 > .pin2"
      />
      <chip name="U1" footprint="soic8" />
      <testpoint name="TP1" footprintVariant="pad" pcbX={7} />
      <trace from="J1.pin3" to="J1.pin1" />
      <trace from="J1.pin1" to="U1.pin1" />
      <trace from="U1.pin1" to="TP1.pin1" />
      <trace from="J1.pin2" to="U1.pin2" />
    </board>,
  )
  circuit.render()
  const warnings = circuit.db.source_property_ignored_warning.list()
  expect(warnings).toHaveLength(1)
  expect(warnings[0]?.message).toContain("found 3")
  expect(warnings[0]?.message).toContain(".TP1")
  expect(circuit.db.source_bus.list()).toEqual([])
  const { simpleRouteJson } = getSimpleRouteJsonFromCircuitJson({
    db: circuit.db,
    subcircuitComponent: circuit.firstChild!,
  })
  expect(simpleRouteJson.differentialPairs).toBeUndefined()
})

test("a selector follows a contact tie without moving the external path", () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <board width={24} height={14} routingDisabled schematicDisabled>
      <chip
        name="J1"
        footprint="soic8"
        pcbX={-6}
        pinLabels={{ pin1: "DP1", pin2: "DN1", pin3: "DP2", pin4: "DN2" }}
      />
      <differentialpair
        positiveConnection="J1.DP2"
        negativeConnection="J1.DN2"
      />
      <chip name="U1" footprint="soic8" pcbX={6} />
      <trace from="J1.DP1" to="J1.DP2" />
      <trace from="J1.DN1" to="J1.DN2" />
      <trace from="J1.DP1" to="U1.pin1" />
      <trace from="J1.DN1" to="U1.pin2" />
    </board>,
  )
  circuit.render()
  const [, , dp, dn] = circuit.db.source_trace.list()
  expect(circuit.db.source_bus.list()).toMatchObject([
    { source_trace_ids: [dp!.source_trace_id, dn!.source_trace_id] },
  ])
  const { simpleRouteJson } = getSimpleRouteJsonFromCircuitJson({
    db: circuit.db,
    subcircuitComponent: circuit.firstChild!,
  })
  expect(simpleRouteJson.connections).toHaveLength(4)
  expect(simpleRouteJson.differentialPairs).toMatchObject([
    { connectionNames: [dp!.source_trace_id, dn!.source_trace_id] },
  ])
  for (const trace of [dp!, dn!]) {
    const connection = simpleRouteJson.connections.find(
      (c) => c.name === trace.source_trace_id,
    )
    expect(connection?.path).toEqual(
      trace.connected_source_port_ids.map(
        (source_port_id) =>
          circuit.db.pcb_port.getWhere({ source_port_id })!.pcb_port_id,
      ),
    )
  }
})
