import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("a footprint's routed via shares its explicit hole and retains its net", async () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <board width={12} height={8} layers={4}>
      <chip
        name="U1"
        pcbX={2}
        footprint={
          <footprint>
            <pcbtrace
              route={[
                {
                  route_type: "wire",
                  x: -4,
                  y: 0,
                  layer: "bottom",
                  width: 0.2,
                },
                {
                  route_type: "wire",
                  x: -1,
                  y: 0,
                  layer: "bottom",
                  width: 0.2,
                },
                {
                  route_type: "via",
                  x: -1,
                  y: 0,
                  from_layer: "bottom",
                  to_layer: "top",
                  hole_diameter: 0.3,
                  outer_diameter: 0.6,
                },
                { route_type: "wire", x: -1, y: 0, layer: "top", width: 0.2 },
                { route_type: "wire", x: 2, y: 0, layer: "top", width: 0.2 },
              ]}
            />
            <via
              pcbX={-1}
              pcbY={0}
              fromLayer="top"
              toLayer="bottom"
              holeDiameter={0.3}
              outerDiameter={0.6}
              connectsTo="net.DATA"
            />
          </footprint>
        }
      />
    </board>,
  )
  await circuit.renderUntilSettled()
  const vias = circuit.db.pcb_via.list()
  // Both drill records overlap in the PCB view.
  expect(vias).toHaveLength(2)
  expect(vias).toContainEqual(
    expect.objectContaining({
      source_net_id: circuit.db.source_net.list()[0]!.source_net_id,
    }),
  )
})
