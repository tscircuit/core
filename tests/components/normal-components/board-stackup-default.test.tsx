import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("a default board emits the two-layer 1.6mm construction", async () => {
  const { circuit } = getTestFixture()
  circuit.add(<board />)
  await circuit.renderUntilSettled()

  expect(circuit.db.pcb_board.list()[0]).toMatchObject({
    num_layers: 2,
    thickness: 1.6,
  })
  expect(circuit.db.pcb_stackup.list()).toMatchObject([
    {
      layers: [{ layer: "top" }, { thickness: 1.43 }, { layer: "bottom" }],
    },
  ])
  expect(circuit.db.source_property_ignored_warning.list()).toHaveLength(0)
})
