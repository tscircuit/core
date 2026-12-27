import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test.failing("flex boards default to 0.12 mm thick", async () => {
  const { circuit } = getTestFixture()
  circuit.add(<board material="flex" width="20mm" height="10mm" />)
  circuit.render()

  await expect(circuit).toMatchSimple3dSnapshot(import.meta.path, {
    camPos: [4, 2, 16],
    poppygl: { width: 720, height: 320, grid: undefined },
  })
  expect(circuit.db.pcb_board.list()[0].thickness).toBe(0.12)
})
