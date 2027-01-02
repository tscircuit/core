import { expect, test } from "bun:test"
import { Board } from "lib/components/normal-components/Board/Board"
import { Chip } from "lib/components/normal-components/Chip"
import { Footprint } from "lib/components/primitive-components/Footprint"
import { Hole } from "lib/components/primitive-components/Hole"
import { PcbVia } from "lib/components/primitive-components/PcbVia"
import { areAllPcbPrimitivesOverlapping } from "lib/components/primitive-components/Port/areAllPcbPrimitivesOverlapping"
import { SmtPad } from "lib/components/primitive-components/SmtPad"
import { Via } from "lib/components/primitive-components/Via"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("Hole, PcbVia, and Via emit non-inverted top/bottom bounds matching overlap checks", async () => {
  const { circuit } = getTestFixture()

  const board = new Board({
    width: "20mm",
    height: "20mm",
    routingDisabled: true,
    schematicDisabled: true,
  })
  const via1 = new Via({
    pcbX: 0,
    pcbY: 0,
    outerDiameter: 1,
    holeDiameter: 0.4,
    fromLayer: "top",
    toLayer: "bottom",
  })
  const via2 = new Via({
    pcbX: 0,
    pcbY: 0,
    outerDiameter: 1,
    holeDiameter: 0.4,
    fromLayer: "top",
    toLayer: "bottom",
  })
  const pcbVia1 = new PcbVia({
    pcbX: -4,
    pcbY: 0,
    outerDiameter: 1,
    holeDiameter: 0.4,
  })
  const pcbVia2 = new PcbVia({
    pcbX: -4,
    pcbY: 0,
    outerDiameter: 1,
    holeDiameter: 0.4,
  })
  const hole = new Hole({
    pcbX: 4,
    pcbY: 0,
    diameter: 2,
  })
  const innerPad = new SmtPad({
    shape: "rect",
    width: 0.4,
    height: 0.4,
    pcbX: 4,
    pcbY: 0,
    layer: "top",
  })
  const fp = new Footprint({})
  fp.add(innerPad)
  const chip = new Chip({ name: "U1", footprint: fp as any })

  board.add(via1)
  board.add(via2)
  board.add(pcbVia1)
  board.add(pcbVia2)
  board.add(hole)
  board.add(chip)
  circuit.add(board)

  await circuit.renderUntilSettled()

  for (const [comp, expectedTop, expectedBottom] of [
    [via1, 0.5, -0.5],
    [pcbVia1, 0.5, -0.5],
    [hole, 1, -1],
  ] as const) {
    const b = comp._getPcbCircuitJsonBounds()
    expect(b.bounds.top).toBeCloseTo(expectedTop, 6)
    expect(b.bounds.bottom).toBeCloseTo(expectedBottom, 6)
    expect(b.bounds.top).toBeGreaterThan(b.bounds.bottom)
  }

  expect(areAllPcbPrimitivesOverlapping([via1, via2])).toBe(true)
  expect(areAllPcbPrimitivesOverlapping([pcbVia1, pcbVia2])).toBe(true)
  expect(areAllPcbPrimitivesOverlapping([hole, innerPad])).toBe(true)
  expect(areAllPcbPrimitivesOverlapping([via1, pcbVia1])).toBe(false)
})
