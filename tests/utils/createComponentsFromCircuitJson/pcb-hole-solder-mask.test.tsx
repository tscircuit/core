import { expect, test } from "bun:test"
import type { AnyCircuitElement } from "circuit-json"
import { Hole } from "lib/components/primitive-components/Hole"
import { createComponentsFromCircuitJson } from "lib/utils/createComponentsFromCircuitJson"

const importHole = (element: Record<string, unknown>) =>
  createComponentsFromCircuitJson(
    { componentName: "U1", componentRotation: "0" },
    [element as AnyCircuitElement],
  ).find((component) => component instanceof Hole) as Hole | undefined

test("keeps solder mask settings on imported non-plated holes", () => {
  const coveredHole = importHole({
    type: "pcb_hole",
    pcb_hole_id: "covered",
    hole_shape: "circle",
    hole_diameter: 0.5,
    is_covered_with_solder_mask: true,
    x: -1,
    y: 0,
  })
  expect(coveredHole?._parsedProps.coveredWithSolderMask).toBe(true)

  const holeWithMargin = importHole({
    type: "pcb_hole",
    pcb_hole_id: "opening",
    hole_shape: "rect",
    hole_width: 1,
    hole_height: 0.5,
    soldermask_margin: 0.15,
    x: 1,
    y: 0,
  })
  expect(holeWithMargin?._parsedProps.solderMaskMargin).toBe(0.15)
  expect(holeWithMargin?._parsedProps.coveredWithSolderMask).toBeUndefined()
})
