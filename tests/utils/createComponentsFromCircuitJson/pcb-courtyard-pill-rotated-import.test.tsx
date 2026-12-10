import { expect, test } from "bun:test"
import type { AnyCircuitElement } from "circuit-json"
import { Footprint } from "lib/components/primitive-components/Footprint"
import { createComponentsFromCircuitJson } from "lib/utils/createComponentsFromCircuitJson"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("createComponentsFromCircuitJson imports pcb_courtyard_pill and rotates on chip placement", () => {
  const { circuit } = getTestFixture()

  const importedElements: AnyCircuitElement[] = [
    {
      type: "pcb_smtpad",
      pcb_smtpad_id: "pcb_smtpad_0",
      shape: "rect",
      x: 1,
      y: 0,
      width: 1,
      height: 1,
      layer: "top",
      port_hints: ["pin1"],
    },
    {
      type: "pcb_courtyard_pill",
      pcb_courtyard_pill_id: "pcb_courtyard_pill_0",
      pcb_component_id: "pcb_component_0",
      center: { x: 1, y: 0 },
      width: 8,
      height: 3,
      radius: 1.5,
      layer: "top",
    },
  ]

  const footprint90 = new Footprint({})
  footprint90.addAll(
    createComponentsFromCircuitJson(
      { componentName: "U1", componentRotation: "0" },
      importedElements,
    ),
  )

  const footprint45 = new Footprint({})
  footprint45.addAll(
    createComponentsFromCircuitJson(
      { componentName: "U2", componentRotation: "0" },
      importedElements,
    ),
  )

  circuit.add(
    <board width="26mm" height="18mm">
      <pcbnotetext
        pcbX={0}
        pcbY={7}
        fontSize={0.85}
        text="Imported pcb_courtyard_pill @ 90deg & 45deg"
      />
      <chip name="U1" pcbX={5} pcbY={0} pcbRotation={90} />
      <pcbnotetext pcbX={5} pcbY={-6} fontSize={0.75} text="U1 90deg -> 3x8" />

      <chip name="U2" pcbX={-6} pcbY={0} pcbRotation={45} />
      <pcbnotetext
        pcbX={-6}
        pcbY={-6}
        fontSize={0.75}
        text="U2 45deg -> outline"
      />
    </board>,
  )

  circuit.selectOne(".U1")!.add(footprint90)
  circuit.selectOne(".U2")!.add(footprint45)
  circuit.render()

  const pills = circuit.db.pcb_courtyard_pill.list()
  const outlines = circuit.db.pcb_courtyard_outline.list()

  expect(pills).toHaveLength(1)
  expect(pills[0]).toMatchObject({
    center: { x: 5, y: 1 },
    width: 3,
    height: 8,
    radius: 1.5,
    layer: "top",
  })

  expect(outlines).toHaveLength(1)
  expect(outlines[0]!.outline).toHaveLength(34)

  expect(circuit).toMatchPcbSnapshot(import.meta.path, { showCourtyards: true })
})
