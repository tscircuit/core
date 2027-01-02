import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("only the traces leaving the tied contacts form a pair", async () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <board width={22} height={12} schematicDisabled>
      <chip name="J1" footprint="soic8" pcbX={-6} />
      <chip name="U1" footprint="soic8" pcbX={6} />
      <trace from="J1.pin8" to="J1.pin7" />
      <trace from="J1.pin5" to="J1.pin6" />
      <trace from="J1.pin7" to="U1.pin2" />
      <trace from="J1.pin6" to="U1.pin3" />
      <differentialpair
        positiveConnection="J1.pin7"
        negativeConnection="J1.pin6"
      />
      <pcbnotetext
        pcbY={-4}
        fontSize={0.5}
        text="J1 pins 7 and 6 form the pair to U1"
      />
    </board>,
  )
  await circuit.renderUntilSettled()
  expect(circuit.db.source_bus.list()).toMatchObject([
    { source_trace_ids: ["source_trace_2", "source_trace_3"] },
  ])
  expect(circuit.db.pcb_trace_error.list()).toEqual([])
  expect(circuit).toMatchPcbSnapshot(import.meta.path)
})
