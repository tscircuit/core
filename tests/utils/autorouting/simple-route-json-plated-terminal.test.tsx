import { expect, test } from "bun:test"
import { getSimpleRouteJsonFromCircuitJson } from "lib/utils/autorouting/getSimpleRouteJsonFromCircuitJson"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("one plated terminal exposes all its copper layers beside a bottom-only pad", () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <board width={12} height={8} layers={4} routingDisabled>
      <pinheader name="J1" pinCount={1} pcbX={-3} />
      <resistor
        name="R1"
        resistance="1k"
        footprint="0402"
        layer="bottom"
        pcbX={3}
      />
      <trace from="J1.pin1" to="R1.pin1" thickness={0.2} />
    </board>,
  )
  circuit.render()
  const { simpleRouteJson } = getSimpleRouteJsonFromCircuitJson({
    circuitJson: circuit.getCircuitJson(),
  })
  const [connection] = simpleRouteJson.connections
  const [hole] = circuit.db.pcb_plated_hole.list()
  expect(connection.pointsToConnect).toHaveLength(2)
  const [pin, pad] = connection.pointsToConnect
  expect(pin).toMatchObject({
    pointId: hole.pcb_port_id,
    pcb_port_id: hole.pcb_port_id,
    port_selector: "J1.pin1",
    layers: ["top", "bottom", "inner1", "inner2"],
  })
  expect(pin).not.toHaveProperty("layer")
  expect(pad).toMatchObject({ port_selector: "R1.pin1", layer: "bottom" })
  expect(pad).not.toHaveProperty("layers")
  expect(connection.path).toEqual([hole.pcb_port_id!, pad.pcb_port_id!])
  expect(connection.externallyConnectedPointIds).toBeUndefined()
})
