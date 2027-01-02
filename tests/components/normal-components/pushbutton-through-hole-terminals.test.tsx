import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("both pad pairs of the through-hole switch reach opposite terminals", async () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <board width={30} height={28}>
      <schematictext text="SW1 via pads 1 and 3" fontSize={0.32} schY={2.6} />
      <resistor
        name="R1"
        resistance="1k"
        footprint="0603"
        schX={-3}
        schY={1.5}
        pcbX={-9}
        pcbY={6}
      />
      <pushbutton name="SW1" footprint="pushbutton" schY={1.5} pcbY={6} />
      <resistor
        name="R2"
        resistance="2k"
        footprint="0603"
        schX={3}
        schY={1.5}
        pcbX={9}
        pcbY={6}
      />
      <trace from="R1.pin2" to="SW1.pin1" />
      <trace from="SW1.pin3" to="R2.pin1" />
      <schematictext text="SW2 via pads 2 and 4" fontSize={0.32} schY={-0.4} />
      <resistor
        name="R3"
        resistance="3k"
        footprint="0603"
        schX={-3}
        schY={-1.5}
        pcbX={-9}
        pcbY={-6}
      />
      <pushbutton
        name="SW2"
        footprint="pushbutton_w6mm_h8mm"
        schY={-1.5}
        pcbY={-6}
      />
      <resistor
        name="R4"
        resistance="4k"
        footprint="0603"
        schX={3}
        schY={-1.5}
        pcbX={9}
        pcbY={-6}
      />
      <trace from="R3.pin2" to="SW2.pin2" />
      <trace from="SW2.pin4" to="R4.pin1" />
    </board>,
  )
  await circuit.renderUntilSettled()
  expect(circuit.db.schematic_trace.list()).toHaveLength(4)
  expect(circuit.db.pcb_trace.list()).toHaveLength(4)
  expect(circuit).toMatchSchematicSnapshot(import.meta.path)
  expect(circuit).toMatchPcbSnapshot(import.meta.path)
})
