import { expect, test } from "bun:test"
import { getSimpleRouteJsonFromCircuitJson } from "lib/utils/autorouting/getSimpleRouteJsonFromCircuitJson"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("a plated port keeps both layers while its breakout stays on one layer", () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <board width={12} height={8} routingDisabled>
      <breakout name="B1">
        <pinheader name="J1" pinCount={1} pcbX={-3} />
        <breakoutpoint connection="J1.pin1" pcbX={1} pcbY={0} />
      </breakout>
    </board>,
  )
  circuit.render()
  const [breakout] = circuit.db.pcb_breakout_point.list()
  const [hole] = circuit.db.pcb_plated_hole.list()
  const { simpleRouteJson } = getSimpleRouteJsonFromCircuitJson({
    db: circuit.db,
    subcircuit_id: breakout.subcircuit_id,
    routingPcbGroupId: breakout.pcb_group_id,
  })
  const [connection] = simpleRouteJson.connections
  expect(connection.pointsToConnect).toMatchObject([
    { pcb_port_id: hole.pcb_port_id, layers: ["top", "bottom"] },
    { pointId: breakout.pcb_breakout_point_id, layer: "top" },
  ])
  expect(connection.pointsToConnect[0]).not.toHaveProperty("layer")
  expect(connection.pointsToConnect[1]).not.toHaveProperty("layers")
})
