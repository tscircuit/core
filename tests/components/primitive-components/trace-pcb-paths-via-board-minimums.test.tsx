import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

const ViaPath = () => (
  <>
    <testpoint name="A" footprintVariant="pad" pcbX={-3} layer="top" />
    <testpoint name="B" footprintVariant="pad" pcbX={3} layer="bottom" />
    <trace
      from=".A > .pin1"
      to=".B > .pin1"
      pcbPaths={[
        [
          ".A > .pin1",
          { x: 3, y: 0 },
          { x: 3, y: 0, via: true, fromLayer: "top", toLayer: "bottom" },
          { x: 3, y: 0 },
          ".B > .pin1",
        ],
      ]}
    />
  </>
)

test("pcbPaths use each board's defaults for dimensions omitted from pcbStyle", async () => {
  const { circuit } = getTestFixture()
  circuit.add(
    <panel width={28} height={10}>
      <board
        name="Left"
        width={12}
        height={8}
        pcbX={-7}
        minViaHoleDiameter={0.35}
        pcbStyle={{ viaHoleDiameter: 0.25 }}
      >
        <ViaPath />
        <pcbnotetext
          text="Styled drill / inferred pad"
          pcbY={2.5}
          fontSize={0.45}
        />
      </board>
      <board
        name="Right"
        width={12}
        height={8}
        pcbX={7}
        minViaHoleDiameter={0.4}
        minViaPadDiameter={0.7}
        pcbStyle={{ viaPadDiameter: 0.55 }}
      >
        <ViaPath />
        <pcbnotetext
          text="Board drill / styled pad"
          pcbY={2.5}
          fontSize={0.45}
        />
      </board>
    </panel>,
  )

  await circuit.renderUntilSettled()

  const vias = circuit.db.pcb_via.list()
  expect(vias.find((via) => via.x < 0)).toMatchObject({
    hole_diameter: 0.25,
    outer_diameter: 0.5,
  })
  expect(vias.find((via) => via.x > 0)).toMatchObject({
    hole_diameter: 0.4,
    outer_diameter: 0.55,
  })
  await expect(circuit).toMatchPcbSnapshot(import.meta.path, {
    width: 900,
    height: 360,
  })
})
