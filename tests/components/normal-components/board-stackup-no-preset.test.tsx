import { expect, test } from "bun:test"
import { pcb_stackup } from "circuit-json"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("a four-layer board defaults to the standard JLCPCB stackup", async () => {
  const { circuit } = getTestFixture()
  circuit.add(<board layers={4} thickness={1.6} />)
  await circuit.renderUntilSettled()

  const stackups = circuit
    .getCircuitJson()
    .filter((el) => el.type === "pcb_stackup")
  expect(stackups).toHaveLength(1)
  const stackup = pcb_stackup.parse(stackups[0])
  expect(stackup.pcb_board_id).toBe(
    circuit.db.pcb_board.list()[0]!.pcb_board_id,
  )
  expect(stackup.layers).toHaveLength(7)
  expect(stackup.layers[1]).toMatchObject({
    material_name: "3313 RC57%",
    relative_permittivity: 4.1,
  })
  expect(stackup.plated_hole_copper_thickness).toBeGreaterThan(0)
})
