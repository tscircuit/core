import { expect, test } from "bun:test"
import { datasheet as ds } from "lib"
import { getTestFixture } from "../../fixtures/get-test-fixture"

test("a schematic with no drawable elements fails before any datasheet inserts", () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <ds.document
      part="U1"
      title="Control inputs"
      revision="A"
      date="2026-12-06"
    >
      <ds.p>Internal circuit</ds.p>
      <ds.schematic alt="Internal circuit">
        <group name="inputs" />
      </ds.schematic>
    </ds.document>,
  )
  expect(() => circuit.render()).toThrow(
    "A datasheet schematic needs drawable elements",
  )
  expect(
    circuit.db.toArray().filter((row) => row.type.startsWith("datasheet_")),
  ).toHaveLength(0)
})
