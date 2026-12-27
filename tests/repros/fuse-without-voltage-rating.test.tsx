import { beforeAll, expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"
import Rp2040SectionBoard from "tests/fixtures/rp2040-section-board"

const { circuit } = getTestFixture()

beforeAll(async () => {
  circuit.add(<Rp2040SectionBoard />)
  circuit.render()
  await expect(circuit).toMatchSchematicSnapshot(import.meta.path)
}, 120_000)

test.failing("fuse without voltageRating omits voltage unit", () => {
  const fuse = circuit.db.source_component
    .list()
    .find((component) => component.name === "F1")!
  const schematicFuse = circuit.db.schematic_component
    .list()
    .find(
      (component) => component.source_component_id === fuse.source_component_id,
    )!
  expect(schematicFuse.symbol_display_value).toBe("500mA")
})
