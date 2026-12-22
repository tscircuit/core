import { expect, test } from "bun:test"
import { datasheet as ds } from "lib"
import { getTestFixture } from "../../fixtures/get-test-fixture"

test("duplicate physical pin numbers stop the document before any pins are emitted", () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <ds.document part="U1" title="Pin functions" revision="A" date="2026-12-06">
      <ds.pinout
        caption="Package terminals"
        pins={[
          [2, "GND", "Power", "Ground"],
          [2, "EN", "Input", "Enable"],
        ]}
      />
    </ds.document>,
  )
  expect(() => circuit.render()).toThrow(
    /datasheet\.pinout .*Duplicate pin number 2/,
  )
  expect(circuit.db.datasheet_block_pin.list()).toHaveLength(0)
})
