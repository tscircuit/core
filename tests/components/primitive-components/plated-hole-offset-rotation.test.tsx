import { expect, test } from "bun:test"
import type {
  PcbHoleCircularWithRectPad,
  PcbHoleRotatedPillWithRectPad,
  PcbHoleWithPolygonPad,
} from "circuit-json"
import { Board } from "lib/components/normal-components/Board/Board"
import { Chip } from "lib/components/normal-components/Chip"
import { Footprint } from "lib/components/primitive-components/Footprint"
import { createComponentsFromCircuitJson } from "lib/utils/createComponentsFromCircuitJson"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("platedhole holeOffsetX/Y rotates with parent component", () => {
  const { circuit } = getTestFixture()

  const fp = (
    <footprint>
      <platedhole
        portHints={["1"]}
        pcbX={0}
        pcbY={0}
        shape="circular_hole_with_rect_pad"
        holeDiameter={0.8}
        rectPadWidth={2}
        rectPadHeight={1.6}
        holeOffsetX={0.5}
        holeOffsetY={0}
      />
    </footprint>
  )

  circuit.add(
    <board width="26mm" height="12mm" routingDisabled>
      <chip name="U1" footprint={fp} pcbX={-9} pcbRotation={0} />
      <chip name="U2" footprint={fp} pcbX={-3} pcbRotation={90} />
      <chip name="U3" footprint={fp} pcbX={3} pcbRotation={180} />
      <chip name="U4" footprint={fp} pcbX={9} pcbRotation={270} />
    </board>,
  )

  circuit.render()

  const holes = circuit.db.pcb_plated_hole
    .list()
    .sort((a, b) => a.x - b.x) as PcbHoleCircularWithRectPad[]

  expect(holes).toHaveLength(4)

  // U1 (0 deg)
  expect(holes[0].rect_ccw_rotation).toBeCloseTo(0, 6)
  expect(holes[0].hole_offset_x).toBeCloseTo(0.5, 6)
  expect(holes[0].hole_offset_y).toBeCloseTo(0, 6)

  // U2 (90 deg CCW)
  expect(holes[1].rect_ccw_rotation).toBeCloseTo(90, 6)
  expect(holes[1].hole_offset_x).toBeCloseTo(0, 6)
  expect(holes[1].hole_offset_y).toBeCloseTo(0.5, 6)

  // U3 (180 deg)
  expect(holes[2].rect_ccw_rotation).toBeCloseTo(180, 6)
  expect(holes[2].hole_offset_x).toBeCloseTo(-0.5, 6)
  expect(holes[2].hole_offset_y).toBeCloseTo(0, 6)

  // U4 (270 deg CCW)
  expect(holes[3].rect_ccw_rotation).toBeCloseTo(270, 6)
  expect(holes[3].hole_offset_x).toBeCloseTo(0, 6)
  expect(holes[3].hole_offset_y).toBeCloseTo(-0.5, 6)

  expect(circuit).toMatchPcbSnapshot(import.meta.path)
})

test("pill_hole_with_rect_pad, polygon pad, bottom flip, and circuit-json inflation preserve transformed hole offsets", () => {
  const { circuit } = getTestFixture()

  const pillFp = (
    <footprint>
      <platedhole
        portHints={["1"]}
        pcbX={0}
        pcbY={0}
        shape="pill_hole_with_rect_pad"
        holeShape="pill"
        padShape="rect"
        holeWidth={0.8}
        holeHeight={1.2}
        rectPadWidth={2.4}
        rectPadHeight={1.8}
        holeOffsetX={0.5}
        holeOffsetY={0.25}
      />
    </footprint>
  )

  const polyFp = (
    <footprint>
      <platedhole
        portHints={["1"]}
        pcbX={0}
        pcbY={0}
        shape="hole_with_polygon_pad"
        holeShape="circle"
        holeDiameter={0.8}
        holeOffsetX={0.5}
        holeOffsetY={0}
        padOutline={[
          { x: -1.5, y: -1 },
          { x: 1.5, y: -1 },
          { x: 1.5, y: 1 },
          { x: -1.5, y: 1 },
        ]}
      />
    </footprint>
  )

  const bottomFp = (
    <footprint>
      <platedhole
        portHints={["1"]}
        pcbX={0}
        pcbY={0}
        shape="circular_hole_with_rect_pad"
        holeDiameter={0.8}
        rectPadWidth={2}
        rectPadHeight={1.6}
        holeOffsetX={0.5}
        holeOffsetY={0.2}
      />
    </footprint>
  )

  circuit.add(
    <board width="30mm" height="12mm" routingDisabled>
      <chip name="U_PILL" footprint={pillFp} pcbX={-8} pcbRotation={90} />
      <chip name="U_POLY" footprint={polyFp} pcbX={0} pcbRotation={90} />
      <chip name="U_BOT" footprint={bottomFp} pcbX={8} layer="bottom" />
    </board>,
  )

  circuit.render()

  const holes = circuit.db.pcb_plated_hole.list()
  const pillHole = holes.find(
    (h) => h.shape === "rotated_pill_hole_with_rect_pad",
  ) as PcbHoleRotatedPillWithRectPad
  const polyHole = holes.find(
    (h) => h.shape === "hole_with_polygon_pad",
  ) as PcbHoleWithPolygonPad
  const bottomHole = holes.find(
    (h) => h.shape === "circular_hole_with_rect_pad",
  ) as PcbHoleCircularWithRectPad

  // 90 deg CCW: (0.5, 0.25) -> (-0.25, 0.5)
  expect(pillHole.hole_ccw_rotation).toBeCloseTo(90, 6)
  expect(pillHole.hole_offset_x).toBeCloseTo(-0.25, 6)
  expect(pillHole.hole_offset_y).toBeCloseTo(0.5, 6)

  // 90 deg CCW: (0.5, 0) -> (0, 0.5)
  expect(polyHole.ccw_rotation).toBeCloseTo(90, 6)
  expect(polyHole.hole_offset_x).toBeCloseTo(0, 6)
  expect(polyHole.hole_offset_y).toBeCloseTo(0.5, 6)

  // Flipped on bottom layer: X mirrors, Y unchanged -> (-0.5, 0.2)
  expect(bottomHole.hole_offset_x).toBeCloseTo(-0.5, 6)
  expect(bottomHole.hole_offset_y).toBeCloseTo(0.2, 6)

  // Round-trip rotated holes through createComponentsFromCircuitJson without double-rotating
  const { circuit: importedCircuit } = getTestFixture()
  const importedFootprint = new Footprint({})
  importedFootprint.addAll(
    createComponentsFromCircuitJson(
      { componentName: "Imported", componentRotation: "0deg" },
      [pillHole, polyHole],
    ),
  )
  const importedChip = new Chip({ name: "Imported" })
  importedChip.add(importedFootprint)
  const importedBoard = new Board({ width: 30, height: 12 })
  importedBoard.add(importedChip)
  importedCircuit.add(importedBoard)
  importedCircuit.render()

  const reimportedPill = importedCircuit.db.pcb_plated_hole
    .list()
    .find(
      (h) => h.shape === "rotated_pill_hole_with_rect_pad",
    ) as PcbHoleRotatedPillWithRectPad
  const reimportedPoly = importedCircuit.db.pcb_plated_hole
    .list()
    .find((h) => h.shape === "hole_with_polygon_pad") as PcbHoleWithPolygonPad

  expect(reimportedPill.hole_offset_x).toBeCloseTo(pillHole.hole_offset_x, 6)
  expect(reimportedPill.hole_offset_y).toBeCloseTo(pillHole.hole_offset_y, 6)
  expect(reimportedPoly.hole_offset_x).toBeCloseTo(polyHole.hole_offset_x, 6)
  expect(reimportedPoly.hole_offset_y).toBeCloseTo(polyHole.hole_offset_y, 6)
})
