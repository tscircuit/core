import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("<fuse /> without voltageRating shows only the current rating", () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board width="12mm" height="10mm">
      <fuse name="F1" currentRating="1A" footprint="1206" />
    </board>,
  )

  circuit.render()

  const sourceComponent = circuit.db.source_component.list()[0] as any
  expect(sourceComponent.display_current_rating).toBe("1A")
  expect(sourceComponent.display_voltage_rating).toBeUndefined()

  const schematicComponent = circuit.db.schematic_component.list()[0] as any
  expect(schematicComponent.symbol_display_value).toBe("1A")
})
