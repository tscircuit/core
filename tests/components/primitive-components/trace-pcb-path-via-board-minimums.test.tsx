import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("pcbPath vias default to the board's drill and pad diameters", async () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <board
      width={12}
      height={8}
      layers={4}
      minViaHoleDiameter="0.3mm"
      minViaPadDiameter="0.6mm"
    >
      <resistor
        name="R1"
        resistance="1k"
        footprint="0603"
        pcbX={-3}
        pcbY={-1}
      />
      <resistor name="R2" resistance="1k" footprint="0603" pcbX={3} pcbY={-1} />
      <trace
        from=".R1 > .pin2"
        to=".R2 > .pin1"
        thickness={0.15}
        pcbPath={[
          { x: 2, y: 2 },
          { x: 2, y: 2, via: true, fromLayer: "top", toLayer: "bottom" },
          { x: 2, y: 2 },
          { x: 4, y: 2 },
          { x: 4, y: 2, via: true, fromLayer: "bottom", toLayer: "top" },
          { x: 4, y: 2 },
        ]}
      />
      <pcbnotetext text="0.3 mm drill / 0.6 mm pad" pcbY={2.7} fontSize={0.5} />
    </board>,
  )

  await circuit.renderUntilSettled()

  const vias = circuit.db.pcb_via.list()
  expect(vias).toHaveLength(2)
  for (const via of vias) {
    expect(via.hole_diameter).toBe(0.3)
    expect(via.outer_diameter).toBe(0.6)
  }
  await expect(circuit).toMatchPcbSnapshot(import.meta.path)
})
