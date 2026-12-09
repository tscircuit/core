import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("pcbtrace reuses a through via whose position has float noise", async () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <board width={20} height={10} layers={4}>
      <pcbtrace
        route={[
          { route_type: "wire", x: -6, y: 0, layer: "top", width: 0.4 },
          { route_type: "wire", x: 0.3, y: 0, layer: "top", width: 0.4 },
          {
            route_type: "via",
            x: 0.3,
            y: 0,
            from_layer: "top",
            to_layer: "inner1",
          },
          { route_type: "wire", x: 0.3, y: 0, layer: "inner1", width: 0.4 },
          { route_type: "wire", x: 6, y: 0, layer: "inner1", width: 0.4 },
        ]}
      />
      {/* 0.1 + 0.2 lands at x = 0.30000000000000004 */}
      <group pcbX={0.1}>
        <via pcbX={0.2} pcbY={0} fromLayer="top" toLayer="bottom" />
      </group>
    </board>,
  )
  await circuit.renderUntilSettled()

  expect(circuit.db.pcb_via.list()).toMatchObject([
    { layers: ["top", "inner1", "inner2", "bottom"] },
  ])
})
