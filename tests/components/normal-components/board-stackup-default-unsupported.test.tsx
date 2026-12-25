import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("an unsupported implicit construction preserves the board thickness and emits no warning", async () => {
  const { circuit } = getTestFixture()
  circuit.add(<board layers={4} thickness={1.4} />)
  await circuit.renderUntilSettled()

  expect(circuit.db.pcb_board.list()[0]).toMatchObject({ thickness: 1.4 })
  expect(circuit.db.pcb_stackup.list()).toHaveLength(0)
  expect(circuit.db.source_property_ignored_warning.list()).toHaveLength(0)
})
