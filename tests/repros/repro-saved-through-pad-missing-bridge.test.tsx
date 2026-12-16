import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("replay a saved through_pad after removing the plated hole", async () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <board width={12} height={8} routeRemaining={false} schematicDisabled>
      <testpoint name="A" footprintVariant="pad" pcbX={-4} />
      <testpoint name="B" footprintVariant="pad" pcbX={4} layer="bottom" />
      <pcbnotetext text="A on top, B on bottom" pcbY={2.8} fontSize={0.48} />
      <pcbnotetext text="No via or plated hole" pcbY={-2.8} fontSize={0.48} />
      <trace from="A.1" to="B.1" />
      <autoroutingphase
        connection="A.1"
        pcbTracePaths={[
          {
            connection: "A.1",
            route: [
              { route_type: "wire", x: -4, y: 0, width: 0.25, layer: "top" },
              {
                route_type: "through_pad",
                start: { x: -0.5, y: 0 },
                end: { x: 0.5, y: 0 },
                start_layer: "top",
                end_layer: "bottom",
                width: 0.25,
              },
              { route_type: "wire", x: 4, y: 0, width: 0.25, layer: "bottom" },
            ],
          },
        ]}
      />
    </board>,
  )
  await circuit.renderUntilSettled()
  expect(circuit.db.pcb_plated_hole.list()).toHaveLength(0)
  expect(circuit.db.pcb_via.list()).toHaveLength(0)
  // Repro: replay accepts the layer change even though nothing joins the layers.
  expect(circuit.db.pcb_autorouting_error.list()).toEqual([])
  expect(circuit.db.pcb_trace.list()).toHaveLength(1)
  await expect(circuit).toMatchPcbSnapshot(import.meta.path)
})
