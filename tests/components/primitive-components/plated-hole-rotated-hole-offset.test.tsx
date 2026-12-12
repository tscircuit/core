import { expect, test } from "bun:test"
import type {
  PcbHoleCircularWithRectPad,
  PcbHolePillWithRectPad,
  PcbHoleRotatedPillWithRectPad,
  PcbHoleWithPolygonPad,
} from "circuit-json"
import { Board } from "lib/components/normal-components/Board/Board"
import { Chip } from "lib/components/normal-components/Chip"
import { Footprint } from "lib/components/primitive-components/Footprint"
import { createComponentsFromCircuitJson } from "lib/utils/createComponentsFromCircuitJson"
import { getTestFixture } from "tests/fixtures/get-test-fixture"
import {
  applyToPoint,
  compose,
  flipY,
  rotate,
  translate,
} from "transformation-matrix"

test("platedhole holeOffsetX/Y rotates with the component pad (#6190)", () => {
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
    <board width="20mm" height="10mm" routingDisabled>
      <chip name="U1" footprint={fp} pcbX={-5} />
      <chip name="U2" footprint={fp} pcbX={0} pcbRotation={90} />
      <chip name="U3" footprint={fp} pcbX={5} pcbRotation={180} />
    </board>,
  )

  circuit.render()

  const holes =
    circuit.db.pcb_plated_hole.list() as PcbHoleCircularWithRectPad[]
  expect(holes).toHaveLength(3)

  expect({
    rot: holes[0]!.rect_ccw_rotation,
    ox: holes[0]!.hole_offset_x,
    oy: holes[0]!.hole_offset_y,
    drillX: holes[0]!.x + (holes[0]!.hole_offset_x ?? 0),
    drillY: holes[0]!.y + (holes[0]!.hole_offset_y ?? 0),
  }).toEqual({
    rot: 0,
    ox: 0.5,
    oy: 0,
    drillX: -4.5,
    drillY: 0,
  })

  expect({
    rot: holes[1]!.rect_ccw_rotation,
    ox: holes[1]!.hole_offset_x,
    oy: holes[1]!.hole_offset_y,
    drillX: holes[1]!.x + (holes[1]!.hole_offset_x ?? 0),
    drillY: holes[1]!.y + (holes[1]!.hole_offset_y ?? 0),
  }).toEqual({
    rot: 90,
    ox: 0,
    oy: 0.5,
    drillX: 0,
    drillY: 0.5,
  })

  expect({
    rot: holes[2]!.rect_ccw_rotation,
    ox: holes[2]!.hole_offset_x,
    oy: holes[2]!.hole_offset_y,
    drillX: holes[2]!.x + (holes[2]!.hole_offset_x ?? 0),
    drillY: holes[2]!.y + (holes[2]!.hole_offset_y ?? 0),
  }).toEqual({
    rot: 180,
    ox: -0.5,
    oy: 0,
    drillX: 4.5,
    drillY: 0,
  })

  expect(circuit).toMatchPcbSnapshot(import.meta.path)
})

test("transforms holeOffsetX/Y across all offset-supporting shapes, non-90 angles, bottom-layer flips, and group rotations", () => {
  const angles = [0, 45, 90, 135, 180, 270]
  const localPad = { x: 1.2, y: -0.4 }
  const localOffset = { x: 0.5, y: 0.2 }

  for (const layer of ["top", "bottom"] as const) {
    for (const deg of angles) {
      const { circuit } = getTestFixture()
      const chipCenter = { x: 3, y: -2 }

      circuit.add(
        <board width="30mm" height="30mm" routingDisabled>
          <chip
            name="U1"
            layer={layer}
            pcbX={chipCenter.x}
            pcbY={chipCenter.y}
            pcbRotation={deg}
            footprint={
              <footprint>
                <platedhole
                  portHints={["1"]}
                  pcbX={localPad.x}
                  pcbY={localPad.y}
                  shape="circular_hole_with_rect_pad"
                  holeDiameter={0.8}
                  rectPadWidth={2}
                  rectPadHeight={1.4}
                  holeOffsetX={localOffset.x}
                  holeOffsetY={localOffset.y}
                />
                <platedhole
                  portHints={["2"]}
                  pcbX={localPad.x}
                  pcbY={localPad.y + 3}
                  shape="pill_hole_with_rect_pad"
                  holeWidth={0.7}
                  holeHeight={1.0}
                  rectPadWidth={2}
                  rectPadHeight={1.6}
                  holeOffsetX={localOffset.x}
                  holeOffsetY={localOffset.y}
                />
                <platedhole
                  portHints={["3"]}
                  pcbX={localPad.x}
                  pcbY={localPad.y + 6}
                  shape="pill"
                  rectPad
                  holeWidth={0.7}
                  holeHeight={1.0}
                  outerWidth={2}
                  outerHeight={1.6}
                  holeOffsetX={localOffset.x}
                  holeOffsetY={localOffset.y}
                />
                <platedhole
                  portHints={["4"]}
                  pcbX={localPad.x}
                  pcbY={localPad.y + 9}
                  shape="hole_with_polygon_pad"
                  holeShape="circle"
                  holeDiameter={0.8}
                  holeOffsetX={localOffset.x}
                  holeOffsetY={localOffset.y}
                  padOutline={[
                    { x: -1, y: -0.8 },
                    { x: 1, y: -0.8 },
                    { x: 1, y: 0.8 },
                    { x: -1, y: 0.8 },
                  ]}
                />
              </footprint>
            }
          />
        </board>,
      )

      circuit.render()

      const componentMatrix = compose(
        translate(chipCenter.x, chipCenter.y),
        rotate((deg * Math.PI) / 180),
        layer === "bottom" ? flipY() : translate(0, 0),
      )

      const holes = circuit.db.pcb_plated_hole.list() as Array<
        | PcbHoleCircularWithRectPad
        | PcbHolePillWithRectPad
        | PcbHoleRotatedPillWithRectPad
        | PcbHoleWithPolygonPad
      >
      expect(holes).toHaveLength(4)

      const localPadYs = [
        localPad.y,
        localPad.y + 3,
        localPad.y + 6,
        localPad.y + 9,
      ]
      holes.forEach((hole, idx) => {
        const expectedPad = applyToPoint(componentMatrix, {
          x: localPad.x,
          y: localPadYs[idx]!,
        })
        const expectedDrill = applyToPoint(componentMatrix, {
          x: localPad.x + localOffset.x,
          y: localPadYs[idx]! + localOffset.y,
        })
        expect(hole.x).toBeCloseTo(expectedPad.x, 9)
        expect(hole.y).toBeCloseTo(expectedPad.y, 9)
        expect(hole.x + (hole.hole_offset_x ?? 0)).toBeCloseTo(
          expectedDrill.x,
          9,
        )
        expect(hole.y + (hole.hole_offset_y ?? 0)).toBeCloseTo(
          expectedDrill.y,
          9,
        )
      })
    }
  }

  // Nested <group pcbRotation> + <chip pcbRotation>, with footprint-frame holeOffsetX/Y
  const { circuit: nestedCircuit } = getTestFixture()
  nestedCircuit.add(
    <board width="20mm" height="20mm" routingDisabled>
      <group pcbX={1} pcbY={2} pcbRotation={90}>
        <chip
          name="U_NESTED"
          pcbX={2}
          pcbY={0}
          pcbRotation={90}
          footprint={
            <footprint>
              <platedhole
                portHints={["1"]}
                pcbX={0}
                pcbY={0}
                pcbRotation={90}
                shape="circular_hole_with_rect_pad"
                holeDiameter={0.8}
                rectPadWidth={2}
                rectPadHeight={1.6}
                holeOffsetX={0.5}
                holeOffsetY={0.25}
              />
            </footprint>
          }
        />
      </group>
    </board>,
  )
  nestedCircuit.render()
  const [nestedHole] =
    nestedCircuit.db.pcb_plated_hole.list() as PcbHoleCircularWithRectPad[]
  expect(nestedHole!.rect_ccw_rotation).toBeCloseTo(270, 9)
  expect(nestedHole!.hole_offset_x).toBeCloseTo(-0.5, 9)
  expect(nestedHole!.hole_offset_y).toBeCloseTo(-0.25, 9)

  // Round-trip through createComponentsFromCircuitJson preserves board-frame offsets
  // and rotates them when the imported component itself is rotated
  const { circuit: importedCircuit } = getTestFixture()
  const importedFootprint = new Footprint({})
  importedFootprint.addAll(
    createComponentsFromCircuitJson(
      { componentName: "Imported", componentRotation: "0deg" },
      nestedCircuit.db.pcb_plated_hole.list(),
    ),
  )
  const importedChip = new Chip({ name: "Imported", pcbRotation: 90 })
  importedChip.add(importedFootprint)
  const importedBoard = new Board({ width: 20, height: 20 })
  importedBoard.add(importedChip)
  importedCircuit.add(importedBoard)
  importedCircuit.render()

  const [reimportedHole] =
    importedCircuit.db.pcb_plated_hole.list() as PcbHoleCircularWithRectPad[]
  expect(reimportedHole!.rect_ccw_rotation).toBeCloseTo(0, 9)
  expect(reimportedHole!.hole_offset_x).toBeCloseTo(0.25, 9)
  expect(reimportedHole!.hole_offset_y).toBeCloseTo(-0.5, 9)
})
