import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("a flex board without a thickness is 0.12mm thick and folds as a thin board", async () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <board
      material="flex"
      width="40mm"
      height="20mm"
      routingDisabled
      schematicDisabled
    >
      <pcbbend
        x1={0}
        y1={-10}
        x2={0}
        y2={10}
        bendAngle={90}
        bendRadius={1}
        bendSide="left"
      />
      <resistor name="R1" resistance="1k" footprint="0603" pcbX={-10} />
      <resistor name="R2" resistance="1k" footprint="0603" pcbX={10} />
    </board>,
  )
  await circuit.renderUntilSettled()
  expect(circuit.db.pcb_board.list()[0]!.thickness).toBe(0.12)
  await expect(circuit).toMatch3dSnapshot(import.meta.path, {
    poppygl: {
      width: 1000,
      height: 760,
      // Look along the bend line so the fold and the board edge are in view.
      camPos: [-35, 30, -55],
      lookAt: [0, 6, 0],
      up: "y+",
      fov: 35,
      backgroundColor: "#f2f3f5",
      ambient: 0.45,
      grid: undefined,
    },
  })
})
