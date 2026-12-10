import { expect, test } from "bun:test"
import { applyEditEvents } from "lib/utils/edit-events/apply-edit-events-to-circuit-json"
import { extractPcbPrimitivesFromCircuitJson } from "lib/utils/extractPcbPrimitivesFromCircuitJson"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("applyEditEvents and extractPcbPrimitivesFromCircuitJson transform pcb_courtyard_pill", () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board width="20mm" height="20mm">
      <pcbnotetext
        pcbX={0}
        pcbY={8}
        fontSize={0.85}
        text="Edit & extract pcb_courtyard_pill"
      />
      <chip
        name="U1"
        pcbX={2}
        pcbY={3}
        pcbRotation={90}
        footprint={
          <footprint>
            <smtpad
              shape="rect"
              width={1}
              height={1}
              pcbX={-2}
              pcbY={0}
              portHints={["pin1"]}
            />
            <smtpad
              shape="rect"
              width={1}
              height={1}
              pcbX={2}
              pcbY={0}
              portHints={["pin2"]}
            />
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
    </board>,
  )

  circuit.render()

  const pcbComponent = circuit.db.pcb_component.list()[0]!
  const extractedPrimitives = extractPcbPrimitivesFromCircuitJson({
    pcbComponent,
    db: circuit.db,
    componentName: "U1",
  })
  const extractedCourtyardPill = extractedPrimitives.find(
    (primitive) => primitive.componentName === "CourtyardPill",
  )!
  expect(extractedCourtyardPill._parsedProps).toMatchObject({
    pcbX: 1,
    pcbY: 0,
    width: 8,
    height: 3,
    radius: 1.5,
  })

  const editedCircuitJson = applyEditEvents({
    circuitJson: circuit.getCircuitJson(),
    editEvents: [
      {
        edit_event_id: "move_u1",
        pcb_edit_event_type: "edit_component_location",
        edit_event_type: "edit_pcb_component_location",
        pcb_component_id: pcbComponent.pcb_component_id,
        original_center: { x: 2, y: 3 },
        new_center: { x: -4, y: -1 },
        in_progress: false,
        created_at: 0,
      },
    ],
  })

  const editedPill = editedCircuitJson.find(
    (element) => element.type === "pcb_courtyard_pill",
  )!
  expect(editedPill).toMatchObject({
    center: { x: -4, y: 0 },
    width: 3,
    height: 8,
    radius: 1.5,
  })

  expect(circuit).toMatchPcbSnapshot(import.meta.path, { showCourtyards: true })
})
