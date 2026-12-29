import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("pcb_courtyard_pill renders in footprints, flips layer, and swaps size on quarter turns", () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board width="30mm" height="20mm" routingDisabled>
      <chip
        name="U1"
        pcbX={-6}
        pcbY={0}
        footprint={
          <footprint>
            <courtyardpill
              pcbX={1}
              pcbY={0}
              width={8}
              height={3}
              radius={1.5}
            />
          </footprint>
        }
      />
      <chip
        name="U2"
        pcbX={6}
        pcbY={0}
        layer="bottom"
        pcbRotation={90}
        footprint={
          <footprint>
            <courtyardpill
              pcbX={1}
              pcbY={2}
              width={8}
              height={3}
              radius={1.5}
            />
          </footprint>
        }
      />
    </board>,
  )

  circuit.render()

  const pcbCourtyardPills = circuit.db.pcb_courtyard_pill.list()
  expect(pcbCourtyardPills).toHaveLength(2)

  expect(pcbCourtyardPills[0]).toMatchObject({
    type: "pcb_courtyard_pill",
    layer: "top",
    center: { x: -5, y: 0 },
    width: 8,
    height: 3,
    radius: 1.5,
  })

  expect(pcbCourtyardPills[1]).toMatchObject({
    type: "pcb_courtyard_pill",
    layer: "bottom",
    width: 3,
    height: 8,
    radius: 1.5,
  })
  // Bottom flipY negates local X (-1, 2), then CCW 90deg maps to (-2, -1) relative to U2 at (6, 0).
  expect(pcbCourtyardPills[1]!.center.x).toBeCloseTo(4, 5)
  expect(pcbCourtyardPills[1]!.center.y).toBeCloseTo(-1, 5)
})
