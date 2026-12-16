import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

const renderTrace = async (
  traceProps: { start: string; end: string } | { from: string; to: string },
) => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board width="20mm" height="20mm">
      <resistor
        name="R1"
        resistance="10k"
        footprint="0402"
        pcbX={-3}
        schX={-2}
      />
      <resistor
        name="R2"
        resistance="10k"
        footprint="0402"
        pcbX={3}
        schX={2}
      />
      <trace name="T_STARTEND" {...traceProps} />
    </board>,
  )

  await circuit.renderUntilSettled()

  return circuit
}

test("trace start/end aliases connect ports and render a schematic trace", async () => {
  const startEndCircuit = await renderTrace({
    start: ".R1 > .pin1",
    end: ".R2 > .pin1",
  })
  const fromToCircuit = await renderTrace({
    from: ".R1 > .pin1",
    to: ".R2 > .pin1",
  })

  const startEndSourceTraces = startEndCircuit.db.source_trace.list()
  const fromToSourceTraces = fromToCircuit.db.source_trace.list()

  expect(startEndSourceTraces).toHaveLength(1)
  expect(fromToSourceTraces).toHaveLength(1)
  expect(startEndSourceTraces[0].connected_source_port_ids).toHaveLength(2)
  expect(startEndSourceTraces[0].connected_source_port_ids).toEqual(
    fromToSourceTraces[0].connected_source_port_ids,
  )

  expect(startEndCircuit.db.schematic_trace.list()).toHaveLength(1)
  expect(fromToCircuit.db.schematic_trace.list()).toHaveLength(1)

  await expect(startEndCircuit).toMatchSchematicSnapshot(import.meta.path)
})
