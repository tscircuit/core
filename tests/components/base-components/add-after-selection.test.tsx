import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("circuit.add includes components added after selection", async () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <resistor
      name="R1"
      resistance="1k"
      footprint="0402"
      pcbX={-2}
      schX={-1.5}
    />,
  )
  expect(circuit.selectOne(".R1")).toBeTruthy()
  circuit.add(
    <resistor name="R2" resistance="2k" footprint="0402" pcbX={2} schX={1.5} />,
  )
  await circuit.renderUntilSettled()
  const circuitJson = circuit.getCircuitJson()
  await expect(circuitJson).toMatchPcbSnapshot(import.meta.path)
  await expect(circuitJson).toMatchSchematicSnapshot(import.meta.path)

  expect(circuit.db.source_component.list().map((c) => c.name)).toEqual([
    "R1",
    "R2",
  ])
  expect(circuit.selectOne(".R2")).toBeTruthy()
  expect(circuit.db.pcb_component.list()).toHaveLength(2)
})
