import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("group pcbRotation rotates pcbFlex auto-layout children", async () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board width="36mm" height="16mm" routingDisabled>
      <group pcbX={10} pcbRotation={90} pcbFlex pcbGap="2mm">
        <resistor name="A" resistance="1k" footprint="0402" />
        <resistor name="B" resistance="1k" footprint="0402" />
      </group>
      <pcbnotetext
        text="Group pcbRotation=90 with pcbFlex: children follow rotated row"
        pcbY={-6}
      />
    </board>,
  )

  await circuit.renderUntilSettled()

  const sourceNameById = new Map(
    circuit.db.source_component
      .list()
      .map((component) => [component.source_component_id, component.name]),
  )
  const componentByName = Object.fromEntries(
    circuit.db.pcb_component
      .list()
      .map((component) => [
        sourceNameById.get(component.source_component_id),
        component,
      ]),
  )

  expect(componentByName.A.center.x).toBeCloseTo(10)
  expect(componentByName.A.center.y).toBeCloseTo(-1.78)
  expect(componentByName.A.rotation).toBeCloseTo(90)
  expect(componentByName.B.center.x).toBeCloseTo(10)
  expect(componentByName.B.center.y).toBeCloseTo(1.78)
  expect(componentByName.B.rotation).toBeCloseTo(90)
  expect(circuit).toMatchPcbSnapshot(import.meta.path)
})
