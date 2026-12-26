import { expect, test } from "bun:test"
import AbbWelcomeGateway from "tests/fixtures/abb-welcome-gateway"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("ABB gateway fuse without voltageRating omits voltage unit", async () => {
  const { circuit } = getTestFixture()
  circuit.pcbDisabled = true

  circuit.add(<AbbWelcomeGateway />)
  await circuit.renderUntilSettled()

  const sourceFuse = circuit.db.source_component
    .list()
    .find((component) => component.name === "F2")
  expect(sourceFuse).toBeDefined()
  expect(sourceFuse!.current_rating_amps).toBe(0.5)
  expect(sourceFuse!.display_current_rating).toBe("500mA")
  expect(sourceFuse!.display_voltage_rating).toBeUndefined()

  const schematicFuse = circuit.db.schematic_component
    .list()
    .find(
      (component) =>
        component.source_component_id === sourceFuse!.source_component_id,
    )
  expect(schematicFuse).toBeDefined()
  expect(schematicFuse!.symbol_display_value).toBe("500mA")

  expect(circuit).toMatchSchematicSnapshot(import.meta.path)
}, 120_000)
