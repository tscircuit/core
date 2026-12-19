import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("separate shield pads on pin zero have internally connected PCB ports", () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <board width={8} height={5}>
      <chip
        name="J1"
        noSchematicRepresentation
        pinLabels={{ pin0: ["SHIELD"] }}
        footprint={
          <footprint>
            <smtpad shape="circle" radius={0.5} pcbX={-2} portHints={["0"]} />
            <smtpad shape="circle" radius={0.5} pcbX={2} portHints={["pin0"]} />
          </footprint>
        }
      />
    </board>,
  )
  circuit.render()
  expect(circuit.db.pcb_smtpad.list().every((pad) => pad.pcb_port_id)).toBe(
    true,
  )
  expect(circuit.db.pcb_port.list()).toHaveLength(2)
  expect(circuit.db.source_component_internal_connection.list()).toHaveLength(1)
  expect(circuit.db.source_port.list()[0].pin_number).toBe(0)
})
