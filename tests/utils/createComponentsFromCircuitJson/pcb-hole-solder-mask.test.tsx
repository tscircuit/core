import { expect, test } from "bun:test"
import type { PCBHole } from "circuit-json"
import { Footprint } from "lib/components/primitive-components/Footprint"
import { createComponentsFromCircuitJson } from "lib/utils/createComponentsFromCircuitJson"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("Circuit JSON footprints preserve solder mask settings on non-plated holes", () => {
  const { circuit } = getTestFixture()
  const savedHoles: PCBHole[] = [
    {
      type: "pcb_hole",
      pcb_hole_id: "covered",
      hole_shape: "circle",
      hole_diameter: 0.5,
      is_covered_with_solder_mask: true,
      x: -4,
      y: 0,
    },
    {
      type: "pcb_hole",
      pcb_hole_id: "rectangle",
      hole_shape: "rect",
      hole_width: 1,
      hole_height: 0.5,
      is_covered_with_solder_mask: false,
      soldermask_margin: 0.15,
      x: -2,
      y: 0,
    },
    {
      type: "pcb_hole",
      pcb_hole_id: "slot",
      hole_shape: "pill",
      hole_width: 1,
      hole_height: 0.5,
      soldermask_margin: 0.2,
      x: 0,
      y: 0,
    },
    {
      type: "pcb_hole",
      pcb_hole_id: "oval",
      hole_shape: "oval",
      hole_width: 1,
      hole_height: 0.5,
      soldermask_margin: 0.3,
      x: 2,
      y: 0,
    },
    {
      type: "pcb_hole",
      pcb_hole_id: "rotated-slot",
      hole_shape: "rotated_pill",
      hole_width: 1,
      hole_height: 0.5,
      ccw_rotation: 30,
      soldermask_margin: 0,
      x: 4,
      y: 0,
    },
  ]
  const footprint = new Footprint({})
  footprint.addAll(
    createComponentsFromCircuitJson(
      { componentName: "U1", componentRotation: "0" },
      savedHoles,
    ),
  )
  circuit.add(
    <board width={12} height={5} routingDisabled>
      <chip name="U1" />
    </board>,
  )
  circuit.selectOne("chip")!.add(footprint)
  circuit.render()

  const holes = circuit.db.pcb_hole.list().toSorted((a, b) => a.x - b.x)
  expect(holes.map((hole) => hole.hole_shape)).toEqual([
    "circle",
    "rect",
    "pill",
    "oval",
    "rotated_pill",
  ])
  expect(holes.map((hole) => hole.is_covered_with_solder_mask)).toEqual([
    true,
    false,
    false,
    false,
    false,
  ])
  expect(holes.map((hole) => hole.soldermask_margin)).toEqual([
    undefined,
    0.15,
    0.2,
    0.3,
    0,
  ])
})
