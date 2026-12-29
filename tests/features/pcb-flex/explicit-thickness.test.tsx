import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("flex boards preserve an explicit thickness", () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <board material="flex" thickness="0.2mm" width="20mm" height="10mm" />,
  )
  circuit.render()

  expect(circuit.db.pcb_board.list()[0].thickness).toBe(0.2)
})
