import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("test points do not require a manufacturer part number", () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <board routingDisabled>
      <testpoint name="TP1" footprintVariant="pad" padDiameter="1.5mm" />
      <chip name="U1" footprint="soic8" />
    </board>,
  )
  circuit.render()

  const warnedNames = circuit.db.source_missing_manufacturer_part_number_warning
    .list()
    .map(
      (warning) =>
        circuit.db.source_component.get(warning.source_component_id)?.name,
    )
  expect(warnedNames).toEqual(["U1"])
})
