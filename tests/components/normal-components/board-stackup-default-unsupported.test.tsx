import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("an unsupported default stackup warns without changing thickness", async () => {
  const { circuit } = getTestFixture()
  circuit.add(<board layers={4} thickness={1.4} />)
  await circuit.renderUntilSettled()

  expect(circuit.db.pcb_board.list()[0]!.thickness).toBe(1.4)
  expect(circuit.db.pcb_stackup.list()).toHaveLength(0)
  expect(circuit.db.source_property_ignored_warning.list()).toMatchObject([
    {
      message: expect.stringContaining(
        'Default fabricatorPreset "jlcpcb_standard" has no stackup template for a 4-layer 1.4mm',
      ),
    },
  ])
})
