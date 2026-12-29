import { expect, test } from "bun:test"
import { getSimpleRouteJsonFromCircuitJson } from "lib/utils/autorouting/getSimpleRouteJsonFromCircuitJson"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("net terminals keep only declared layers and do not turn a lone pin into a connection", () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <board width={12} height={8} layers={4} routingDisabled>
      <pinheader name="J1" pinCount={2} pcbX={-3} />
      <resistor name="R1" resistance="1k" footprint="0402" pcbX={3} />
      <trace from="J1.pin1" to="net.SIGNAL" />
      <trace from="R1.pin1" to="net.SIGNAL" />
      <trace from="J1.pin2" to="net.UNUSED" />
    </board>,
  )
  circuit.render()
  const [hole] = circuit.db.pcb_plated_hole.list()
  circuit.db.pcb_port.update(hole.pcb_port_id!, {
    layers: ["bottom", "inner2", "bottom"],
  })
  const { simpleRouteJson } = getSimpleRouteJsonFromCircuitJson({
    db: circuit.db,
  })
  expect(simpleRouteJson.connections).toHaveLength(1)
  const [net] = simpleRouteJson.connections
  expect(net.pointsToConnect).toHaveLength(2)
  expect(
    net.pointsToConnect.find((p) => p.pcb_port_id === hole.pcb_port_id),
  ).toMatchObject({ layers: ["bottom", "inner2"] })
  expect(net.externallyConnectedPointIds).toBeUndefined()
})
