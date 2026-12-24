import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("string pcbRotation respects radians and clockwise direction", () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board width="40mm" height="20mm" routingDisabled>
      <resistor
        name="R_RAD"
        resistance="1k"
        footprint="0603"
        pcbX={-10}
        pcbY={0}
        pcbRotation="1.57rad"
      />
      <resistor
        name="R_CW"
        resistance="1k"
        footprint="0603"
        pcbX={0}
        pcbY={0}
        pcbRotation="90deg cw"
      />
      <resistor
        name="R_CCW"
        resistance="1k"
        footprint="0603"
        pcbX={10}
        pcbY={0}
        pcbRotation="90deg ccw"
      />
    </board>,
  )

  circuit.render()

  const rotationByName = (name: string) => {
    const source = circuit.db.source_component
      .list()
      .find((c) => c.name === name)!
    return circuit.db.pcb_component
      .list()
      .find((c) => c.source_component_id === source.source_component_id)!
      .rotation
  }

  expect(rotationByName("R_RAD")).toBeCloseTo((1.57 * 180) / Math.PI, 2)
  expect(rotationByName("R_CW")).toBeCloseTo(270, 2)
  expect(rotationByName("R_CCW")).toBeCloseTo(90, 2)
})
