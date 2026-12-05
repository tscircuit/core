import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

const { circuit } = getTestFixture()

const footprint = (
  <footprint>
    <smtpad
      shape="rect"
      portHints={["pin1"]}
      pcbX={0}
      pcbY={0}
      width={1}
      height={1}
    />
    <fabricationnotetext text="FAB" pcbX={0} pcbY={2} fontSize={1} />
  </footprint>
)

circuit.add(
  <board width="60mm" height="16mm" routingDisabled>
    <fabricationnotetext
      text="BOARD BOTTOM"
      layer="bottom"
      pcbY={6}
      fontSize={1}
    />
    <pcbnotetext text="T45 top 45" pcbX={-21} pcbY={-6} fontSize={0.8} />
    <pcbnotetext text="B0 bottom 0" pcbX={-7} pcbY={-6} fontSize={0.8} />
    <pcbnotetext text="B45 bottom 45" pcbX={7} pcbY={-6} fontSize={0.8} />
    <pcbnotetext text="B180 bottom 180" pcbX={21} pcbY={-6} fontSize={0.8} />
    <chip
      name="T45"
      layer="top"
      pcbX={-21}
      pcbRotation={45}
      footprint={footprint}
    />
    <chip name="B0" layer="bottom" pcbX={-7} footprint={footprint} />
    <chip
      name="B45"
      layer="bottom"
      pcbX={7}
      pcbRotation={45}
      footprint={footprint}
    />
    <chip
      name="B180"
      layer="bottom"
      pcbX={21}
      pcbRotation={180}
      footprint={footprint}
    />
  </board>,
)
circuit.render()

const fabTextOf = (componentName: string) => {
  const pcbComponentId = circuit.selectOne(
    `.${componentName}`,
  )?.pcb_component_id
  return circuit.db.pcb_fabrication_note_text
    .list()
    .find((text) => text.pcb_component_id === pcbComponentId)
}

test("bottom-side fabrication note text snapshot", () => {
  expect(circuit).toMatchPcbSnapshot(import.meta.path)
})

test("fabrication note text controls follow their placement", () => {
  const boardText = circuit.db.pcb_fabrication_note_text
    .list()
    .find((text) => text.text === "BOARD BOTTOM")
  expect(boardText).toMatchObject({ layer: "bottom", ccw_rotation: 0 })
  expect(fabTextOf("T45")).toMatchObject({ layer: "top", ccw_rotation: 45 })
  for (const name of ["B0", "B45", "B180"]) {
    expect(fabTextOf(name)?.layer).toBe("bottom")
  }
})

// A flipped footprint frame currently decomposes to 180 - θ, so the note on an
// unrotated bottom part is upside down (180) and B45 points at 135.
test.failing(
  "fabrication note text on a bottom part keeps the part's rotation",
  () => {
    expect(fabTextOf("B0")?.ccw_rotation).toBe(0)
    expect(fabTextOf("B45")?.ccw_rotation).toBe(45)
    expect(fabTextOf("B180")?.ccw_rotation).toBe(180)
  },
)
