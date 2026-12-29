import { expect, test } from "bun:test"
import type { AnyCircuitElement } from "circuit-json"
import { Footprint } from "lib/components/primitive-components/Footprint"
import { createComponentsFromCircuitJson } from "lib/utils/createComponentsFromCircuitJson"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("createComponentsFromCircuitJson preserves pcb_courtyard_pill", () => {
  const { circuit } = getTestFixture()
  const footprint = new Footprint({})

  const importedComponents = createComponentsFromCircuitJson(
    {
      componentName: "U1",
      componentRotation: "0",
    },
    [
      {
        type: "pcb_courtyard_pill",
        pcb_courtyard_pill_id: "pcb_courtyard_pill_0",
        pcb_component_id: "pcb_component_0",
        center: { x: 1.5, y: -2 },
        width: 8,
        height: 3,
        radius: 1.5,
        layer: "bottom",
      },
    ] as AnyCircuitElement[],
  )

  for (const component of importedComponents) {
    footprint.add(component)
  }

  circuit.add(
    <board width="20mm" height="20mm" routingDisabled>
      <chip name="U1" layer="top" footprint={footprint as any} />
    </board>,
  )
  circuit.render()

  const pcbCourtyardPills = circuit.db.pcb_courtyard_pill.list()
  expect(pcbCourtyardPills).toHaveLength(1)
  expect(pcbCourtyardPills[0]).toMatchObject({
    type: "pcb_courtyard_pill",
    center: { x: 1.5, y: -2 },
    width: 8,
    height: 3,
    radius: 1.5,
    layer: "bottom",
  })
})
