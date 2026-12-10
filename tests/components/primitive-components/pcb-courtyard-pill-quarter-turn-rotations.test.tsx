import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

const createOffsetPillFootprint = () => (
  <footprint>
    <smtpad
      shape="rect"
      width={0.8}
      height={0.8}
      pcbX={-0.5}
      pcbY={0.5}
      portHints={["pin1"]}
    />
    <smtpad
      shape="rect"
      width={0.8}
      height={0.8}
      pcbX={2.5}
      pcbY={0.5}
      portHints={["pin2"]}
    />
    <courtyardpill pcbX={1} pcbY={0.5} width={6} height={2} radius={1} />
  </footprint>
)

test("pcb_courtyard_pill handles 0, 90, 180, and 270 rotations on top and bottom layers", () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board width="44mm" height="28mm">
      <pcbnotetext
        pcbX={0}
        pcbY={12}
        fontSize={1}
        text="CourtyardPill 0/90/180/270 top & bottom"
      />

      <chip
        name="UT0"
        pcbX={-15}
        pcbY={5}
        pcbRotation={0}
        footprint={createOffsetPillFootprint()}
      />
      <pcbnotetext pcbX={-15} pcbY={9.5} fontSize={0.7} text="UT0 0deg 6x2" />

      <chip
        name="UT90"
        pcbX={-5}
        pcbY={5}
        pcbRotation={90}
        footprint={createOffsetPillFootprint()}
      />
      <pcbnotetext pcbX={-5} pcbY={9.5} fontSize={0.7} text="UT90 90deg 2x6" />

      <chip
        name="UT180"
        pcbX={5}
        pcbY={5}
        pcbRotation={180}
        footprint={createOffsetPillFootprint()}
      />
      <pcbnotetext pcbX={5} pcbY={9.5} fontSize={0.7} text="UT180 180deg 6x2" />

      <chip
        name="UT270"
        pcbX={15}
        pcbY={5}
        pcbRotation={270}
        footprint={createOffsetPillFootprint()}
      />
      <pcbnotetext
        pcbX={15}
        pcbY={9.5}
        fontSize={0.7}
        text="UT270 270deg 2x6"
      />

      <chip
        name="UB0"
        pcbX={-15}
        pcbY={-6}
        pcbRotation={0}
        layer="bottom"
        footprint={createOffsetPillFootprint()}
      />
      <pcbnotetext
        pcbX={-15}
        pcbY={-11}
        fontSize={0.7}
        text="UB0 bot 0deg 6x2"
      />

      <chip
        name="UB90"
        pcbX={-5}
        pcbY={-6}
        pcbRotation={90}
        layer="bottom"
        footprint={createOffsetPillFootprint()}
      />
      <pcbnotetext
        pcbX={-5}
        pcbY={-11}
        fontSize={0.7}
        text="UB90 bot 90deg 2x6"
      />

      <chip
        name="UB180"
        pcbX={5}
        pcbY={-6}
        pcbRotation={180}
        layer="bottom"
        footprint={createOffsetPillFootprint()}
      />
      <pcbnotetext
        pcbX={5}
        pcbY={-11}
        fontSize={0.7}
        text="UB180 bot 180deg 6x2"
      />

      <chip
        name="UB270"
        pcbX={15}
        pcbY={-6}
        pcbRotation={270}
        layer="bottom"
        footprint={createOffsetPillFootprint()}
      />
      <pcbnotetext
        pcbX={15}
        pcbY={-11}
        fontSize={0.7}
        text="UB270 bot 270deg 2x6"
      />
    </board>,
  )

  circuit.render()

  const pills = circuit.db.pcb_courtyard_pill.list()
  expect(pills).toHaveLength(8)
  expect(circuit.db.pcb_courtyard_outline.list()).toHaveLength(0)

  // Every pill center must match the midpoint of its two emitted pads,
  // and width/height must align with the pad separation axis in board space.
  for (const pcbComponent of circuit.db.pcb_component.list()) {
    const componentPads = circuit.db.pcb_smtpad
      .list()
      .filter((pad) => pad.pcb_component_id === pcbComponent.pcb_component_id)
    const pill = pills.find(
      (candidate) =>
        candidate.pcb_component_id === pcbComponent.pcb_component_id,
    )!
    expect(componentPads).toHaveLength(2)
    const padA = componentPads[0]!
    const padB = componentPads[1]!
    if ("x" in padA && "x" in padB) {
      const padMidpointX = (padA.x + padB.x) / 2
      const padMidpointY = (padA.y + padB.y) / 2
      expect(pill.center.x).toBeCloseTo(padMidpointX, 6)
      expect(pill.center.y).toBeCloseTo(padMidpointY, 6)

      const padsSpanAlongX =
        Math.abs(padB.x - padA.x) > Math.abs(padB.y - padA.y)
      if (padsSpanAlongX) {
        expect(pill.width).toBe(6)
        expect(pill.height).toBe(2)
      } else {
        expect(pill.width).toBe(2)
        expect(pill.height).toBe(6)
      }
      expect(pill.radius).toBe(1)
      expect(pcbComponent.layer).toBe(pill.layer)
    }
  }

  expect(circuit).toMatchPcbSnapshot(import.meta.path, { showCourtyards: true })
})
