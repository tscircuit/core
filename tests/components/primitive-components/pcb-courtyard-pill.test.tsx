import { test, expect } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("pcb_courtyard_pill", () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board width="20mm" height="20mm">
      <courtyardpill width={2} height={3} radius={0.5} />
      <courtyardpill
        width={4}
        height={1}
        radius={0.25}
        pcbX={5}
        layer="bottom"
      />
    </board>,
  )

  const pcbCourtyardPills = circuit
    .getCircuitJson()
    .filter((c) => c.type === "pcb_courtyard_pill")

  expect(pcbCourtyardPills.length).toBe(2)
  expect(pcbCourtyardPills[0]).toMatchObject({
    type: "pcb_courtyard_pill",
    width: 2,
    height: 3,
    radius: 0.5,
    layer: "top",
    center: { x: 0, y: 0 },
  })
  expect(pcbCourtyardPills[1]).toMatchObject({
    type: "pcb_courtyard_pill",
    width: 4,
    height: 1,
    radius: 0.25,
    layer: "bottom",
    center: { x: 5, y: 0 },
  })
})
