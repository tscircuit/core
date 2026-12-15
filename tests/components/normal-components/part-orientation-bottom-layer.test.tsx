import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("pin1_location of a bottom-layer part is the same at every rotation", async () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board width="50mm" height="12mm" routingDisabled>
      <chip name="U1" footprint="soic8" pcbX={-20} />
      <chip name="U2" footprint="soic8" pcbX={-10} layer="bottom" />
      <chip
        name="U3"
        footprint="soic8"
        pcbX={0}
        layer="bottom"
        pcbRotation={90}
      />
      <chip
        name="U4"
        footprint="soic8"
        pcbX={10}
        layer="bottom"
        pcbRotation={180}
      />
      <chip
        name="U5"
        footprint="soic8"
        pcbX={20}
        layer="bottom"
        pcbRotation={270}
      />
      <pcbnotetext text="U1 top 0" pcbX={-20} pcbY={4.8} fontSize={0.8} />
      <pcbnotetext text="U2 bottom 0" pcbX={-10} pcbY={4.8} fontSize={0.8} />
      <pcbnotetext text="U3 bottom 90" pcbX={0} pcbY={4.8} fontSize={0.8} />
      <pcbnotetext text="U4 bottom 180" pcbX={10} pcbY={4.8} fontSize={0.8} />
      <pcbnotetext text="U5 bottom 270" pcbX={20} pcbY={4.8} fontSize={0.8} />
      <pcbnotetext
        text="same footprint: pin1_location = leftside_top for all five"
        pcbY={-4.8}
        fontSize={0.8}
      />
    </board>,
  )
  await circuit.renderUntilSettled()

  // The location describes the unrotated footprint seen from the top, so the
  // layer and the rotation a part is placed with must not change it.
  expect(
    circuit.db.pcb_component.list().map((component) => component.pin1_location),
  ).toEqual([
    "leftside_top",
    "leftside_top",
    "leftside_top",
    "leftside_top",
    "leftside_top",
  ])

  expect(circuit).toMatchPcbSnapshot(import.meta.path)
})
