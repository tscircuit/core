import { expect, test } from "bun:test"
import type { FootprintProp } from "@tscircuit/props"
import type { PcbPlatedHole } from "circuit-json"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("Circuit JSON footprint import preserves solder mask settings on plated holes", async () => {
  const footprint: PcbPlatedHole[] = [
    {
      type: "pcb_plated_hole",
      pcb_plated_hole_id: "circle_covered",
      shape: "circle",
      hole_diameter: 0.6,
      outer_diameter: 1.2,
      is_covered_with_solder_mask: true,
      layers: ["top", "bottom"],
      port_hints: ["circle_covered"],
      x: -8,
      y: 2,
    },
    {
      type: "pcb_plated_hole",
      pcb_plated_hole_id: "circular_rect_margin",
      shape: "circular_hole_with_rect_pad",
      hole_shape: "circle",
      pad_shape: "rect",
      hole_diameter: 0.6,
      rect_pad_width: 1.4,
      rect_pad_height: 1.2,
      hole_offset_x: 0,
      hole_offset_y: 0,
      soldermask_margin: 0.15,
      layers: ["top", "bottom"],
      port_hints: ["circular_rect_margin"],
      x: -5,
      y: 2,
    },
    {
      type: "pcb_plated_hole",
      pcb_plated_hole_id: "pill_covered",
      shape: "pill",
      hole_width: 1.2,
      hole_height: 0.5,
      outer_width: 1.8,
      outer_height: 1.1,
      ccw_rotation: 0,
      is_covered_with_solder_mask: true,
      layers: ["top", "bottom"],
      port_hints: ["pill_covered"],
      x: -2,
      y: 2,
    },
    {
      type: "pcb_plated_hole",
      pcb_plated_hole_id: "oval_margin",
      shape: "oval",
      hole_width: 1.2,
      hole_height: 0.5,
      outer_width: 1.8,
      outer_height: 1.1,
      ccw_rotation: 0,
      soldermask_margin: 0.1,
      layers: ["top", "bottom"],
      port_hints: ["oval_margin"],
      x: 2,
      y: 2,
    },
    {
      type: "pcb_plated_hole",
      pcb_plated_hole_id: "pill_rect_negative_margin",
      shape: "pill_hole_with_rect_pad",
      hole_shape: "pill",
      pad_shape: "rect",
      hole_width: 1.2,
      hole_height: 0.5,
      rect_pad_width: 2,
      rect_pad_height: 1.2,
      hole_offset_x: 0,
      hole_offset_y: 0,
      soldermask_margin: -0.05,
      layers: ["top", "bottom"],
      port_hints: ["pill_rect_negative_margin"],
      x: 6,
      y: 2,
    },
    {
      type: "pcb_plated_hole",
      pcb_plated_hole_id: "rotated_pill_rect_covered",
      shape: "rotated_pill_hole_with_rect_pad",
      hole_shape: "rotated_pill",
      pad_shape: "rect",
      hole_width: 1.2,
      hole_height: 0.5,
      hole_ccw_rotation: 30,
      rect_pad_width: 2,
      rect_pad_height: 1.2,
      rect_ccw_rotation: 30,
      hole_offset_x: 0,
      hole_offset_y: 0,
      is_covered_with_solder_mask: true,
      layers: ["top", "bottom"],
      port_hints: ["rotated_pill_rect_covered"],
      x: -4,
      y: -2,
    },
    {
      type: "pcb_plated_hole",
      pcb_plated_hole_id: "polygon_pad_margin",
      shape: "hole_with_polygon_pad",
      hole_shape: "circle",
      hole_diameter: 0.6,
      pad_outline: [
        { x: -0.8, y: -0.6 },
        { x: 0.8, y: -0.6 },
        { x: 0.8, y: 0.6 },
        { x: -0.8, y: 0.6 },
      ],
      hole_offset_x: 0,
      hole_offset_y: 0,
      soldermask_margin: 0.2,
      layers: ["top", "bottom"],
      port_hints: ["polygon_pad_margin"],
      x: 0,
      y: -2,
    },
    {
      type: "pcb_plated_hole",
      pcb_plated_hole_id: "circle_zero_margin",
      shape: "circle",
      hole_diameter: 0.6,
      outer_diameter: 1.2,
      is_covered_with_solder_mask: false,
      soldermask_margin: 0,
      layers: ["top", "bottom"],
      port_hints: ["circle_zero_margin"],
      x: 4,
      y: -2,
    },
    {
      type: "pcb_plated_hole",
      pcb_plated_hole_id: "circle_default",
      shape: "circle",
      hole_diameter: 0.6,
      outer_diameter: 1.2,
      layers: ["top", "bottom"],
      port_hints: ["circle_default"],
      x: 8,
      y: -2,
    },
  ]

  const { circuit } = getTestFixture()
  circuit.add(
    <board width={24} height={12} routingDisabled schematicDisabled>
      <chip name="U1" footprint={footprint as unknown as FootprintProp} />
    </board>,
  )
  await circuit.renderUntilSettled()

  const platedHoles = circuit
    .getCircuitJson()
    .filter(
      (element): element is PcbPlatedHole => element.type === "pcb_plated_hole",
    )

  expect(platedHoles).toHaveLength(footprint.length)

  const byHint = new Map<string, PcbPlatedHole>()
  for (const hole of platedHoles) {
    for (const hint of hole.port_hints ?? []) {
      byHint.set(hint, hole)
    }
  }

  const getHole = (hint: string) => {
    const hole = byHint.get(hint)
    expect(hole).toBeDefined()
    return hole!
  }

  expect(getHole("circle_covered").is_covered_with_solder_mask).toBe(true)
  expect(getHole("circle_covered").soldermask_margin).toBeUndefined()

  expect(getHole("circular_rect_margin").is_covered_with_solder_mask).toBe(
    false,
  )
  expect(getHole("circular_rect_margin").soldermask_margin).toBe(0.15)

  expect(getHole("pill_covered").is_covered_with_solder_mask).toBe(true)
  expect(getHole("pill_covered").soldermask_margin).toBeUndefined()

  expect(getHole("oval_margin").is_covered_with_solder_mask).toBe(false)
  expect(getHole("oval_margin").soldermask_margin).toBe(0.1)

  expect(getHole("pill_rect_negative_margin").is_covered_with_solder_mask).toBe(
    false,
  )
  expect(getHole("pill_rect_negative_margin").soldermask_margin).toBe(-0.05)

  expect(getHole("rotated_pill_rect_covered").is_covered_with_solder_mask).toBe(
    true,
  )
  expect(getHole("rotated_pill_rect_covered").soldermask_margin).toBeUndefined()

  expect(getHole("polygon_pad_margin").is_covered_with_solder_mask).toBe(false)
  expect(getHole("polygon_pad_margin").soldermask_margin).toBe(0.2)

  expect(getHole("circle_zero_margin").is_covered_with_solder_mask).toBe(false)
  expect(getHole("circle_zero_margin").soldermask_margin).toBe(0)

  expect(getHole("circle_default").is_covered_with_solder_mask).toBe(false)
  expect(getHole("circle_default").soldermask_margin).toBeUndefined()
})
