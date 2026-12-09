import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("pcbtrace reuses a through via at a layer transition", async () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <board width={20} height={10} layers={4}>
      <smtpad shape="rect" pcbX={-6} width={2} height={2} layer="top" />
      <platedhole shape="circle" pcbX={6} outerDiameter={2} holeDiameter={1} />
      <pcbtrace
        route={[
          { route_type: "wire", x: -6, y: 0, layer: "top", width: 0.4 },
          { route_type: "wire", x: 0, y: 0, layer: "top", width: 0.4 },
          {
            route_type: "via",
            x: 0,
            y: 0,
            from_layer: "top",
            to_layer: "inner1",
            outer_diameter: 2.4,
            hole_diameter: 1.2,
          },
          { route_type: "wire", x: 0, y: 0, layer: "inner1", width: 0.4 },
          { route_type: "wire", x: 6, y: 0, layer: "inner1", width: 0.4 },
        ]}
      />
      <via
        pcbX={0}
        pcbY={0}
        fromLayer="top"
        toLayer="bottom"
        outerDiameter={1.4}
        holeDiameter={0.6}
      />
      <pcbnotetext pcbY={3} fontSize={0.8} text="Expected: one through via" />
    </board>,
  )
  await circuit.renderUntilSettled()

  const viasAtTransition = circuit.db.pcb_via
    .list()
    .filter((via) => via.x === 0 && via.y === 0)
  expect(viasAtTransition).toMatchObject([
    { layers: ["top", "inner1", "inner2", "bottom"] },
  ])
  await expect(circuit).toMatchPcbSnapshot(import.meta.path, {
    layer: "top",
    showPcbNotes: true,
    shouldDrawErrors: false,
  })
})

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
