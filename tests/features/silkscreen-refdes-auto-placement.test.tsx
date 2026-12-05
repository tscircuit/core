import { expect, test } from "bun:test"
import { doBoundsOverlap, getBoundingBox } from "@tscircuit/math-utils"
import { getPcbTextBounds } from "lib/components/base-components/NormalComponent/utils/getPcbTextBounds"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

const toBounds = (rect: {
  x: number
  y: number
  width: number
  height: number
}) =>
  getBoundingBox({
    center: { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 },
    width: rect.width,
    height: rect.height,
  })

test("silkscreenTextPosition='outside' flips side-by-side passives when refdes labels collide with each other", () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board
      width="12mm"
      height="10mm"
      routingDisabled
      pcbStyle={{ silkscreenTextPosition: "outside" }}
    >
      {/* Side-by-side 0402 passives whose default top labels ("R_LEFT", "R_RIGHT") overlap horizontally */}
      <resistor
        name="R_LEFT"
        resistance="10k"
        footprint="0402"
        pcbX={-0.6}
        pcbY={0}
      />
      <resistor
        name="R_RIGHT"
        resistance="10k"
        footprint="0402"
        pcbX={0.6}
        pcbY={0}
      />
    </board>,
  )

  circuit.render()

  const texts = circuit.db.pcb_silkscreen_text.list()
  const leftText = texts.find((t) => t.text === "R_LEFT")!
  const rightText = texts.find((t) => t.text === "R_RIGHT")!

  expect(leftText).toBeDefined()
  expect(rightText).toBeDefined()
  expect(
    doBoundsOverlap(
      toBounds(getPcbTextBounds(leftText)),
      toBounds(getPcbTextBounds(rightText)),
    ),
  ).toBe(false)
})

test("pcbStyle.silkscreenTextPosition='outside' places dense and non-passive refdes labels without part, label, or board-edge overlap", () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board
      width="16mm"
      height="10mm"
      routingDisabled
      pcbStyle={{ silkscreenTextPosition: "outside" }}
    >
      {/* Top resistor near board top edge (y = +4.2 on a [-5, +5] board) */}
      <resistor
        name="R_EDGE"
        resistance="10k"
        footprint="0402"
        pcbX={-4.5}
        pcbY={4.2}
      />

      {/* Tight 3-resistor vertical stack where both top & bottom of R_MID are blocked */}
      <resistor
        name="R_TOP"
        resistance="10k"
        footprint="0402"
        pcbX={0}
        pcbY={0.85}
      />
      <resistor
        name="R_MID"
        resistance="10k"
        footprint="0402"
        pcbX={0}
        pcbY={0}
      />
      <resistor
        name="R_BOT"
        resistance="10k"
        footprint="0402"
        pcbX={0}
        pcbY={-0.85}
      />

      {/* Non-passive diode whose default top label collides with R_BLOCKER above it */}
      <diode name="D1" footprint="0603" pcbX={4.5} pcbY={-0.5} />
      <resistor
        name="R_BLOCKER"
        resistance="1k"
        footprint="0603"
        pcbX={4.5}
        pcbY={0.9}
      />
    </board>,
  )

  circuit.render()

  const texts = circuit.db.pcb_silkscreen_text.list()
  const pcbComponents = circuit.db.pcb_component.list()

  const rEdgeText = texts.find((t) => t.text === "R_EDGE")!
  const rMidText = texts.find((t) => t.text === "R_MID")!
  const d1Text = texts.find((t) => t.text === "D1")!

  expect(rEdgeText).toBeDefined()
  expect(rMidText).toBeDefined()
  expect(d1Text).toBeDefined()

  // 1. R_EDGE text stays inside board [-8, 8] x [-5, 5]
  const rEdgeBounds = toBounds(getPcbTextBounds(rEdgeText))
  expect(rEdgeBounds.maxY).toBeLessThanOrEqual(5)
  expect(rEdgeBounds.minY).toBeGreaterThanOrEqual(-5)

  // 2. R_MID moved laterally off x=0 outside its own body and silkscreen outline
  expect(Math.abs(rMidText.anchor_position.x)).toBeGreaterThan(1)

  // 3. Non-passive D1 moved below y = -0.5 away from R_BLOCKER
  expect(d1Text.anchor_position.y).toBeLessThan(-0.5)

  // 4. Every refdes label avoids all component bodies (including own body) and other labels
  for (const text of texts) {
    const tBounds = toBounds(getPcbTextBounds(text))
    expect(tBounds.minX).toBeGreaterThanOrEqual(-8)
    expect(tBounds.maxX).toBeLessThanOrEqual(8)
    expect(tBounds.minY).toBeGreaterThanOrEqual(-5)
    expect(tBounds.maxY).toBeLessThanOrEqual(5)

    for (const comp of pcbComponents) {
      const cBounds = getBoundingBox({
        center: comp.center,
        width: comp.width,
        height: comp.height,
      })
      expect(doBoundsOverlap(tBounds, cBounds)).toBe(false)
    }
    for (const other of texts) {
      if (other.pcb_silkscreen_text_id === text.pcb_silkscreen_text_id) continue
      const oBounds = toBounds(getPcbTextBounds(other))
      expect(doBoundsOverlap(tBounds, oBounds)).toBe(false)
    }
  }
})

test("manual pcbSx silkscreen positions are preserved and pcbStyle.silkscreenTextPosition modes are honored", () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board
      width="20mm"
      height="12mm"
      routingDisabled
      pcbStyle={{ silkscreenTextPosition: "outside" }}
    >
      <resistor
        name="R_MANUAL"
        resistance="1k"
        footprint="0402"
        pcbX={-6}
        pcbY={0}
        pcbSx={{ "& silkscreentext": { pcbX: 0, pcbY: 0.9 } }}
      />
      {/* Blocker directly at (-6, 1.1) — manual pcbSx label must NOT be moved even under board outside mode */}
      <capacitor
        name="C_BLOCK"
        capacitance="100nF"
        footprint="0402"
        pcbX={-6}
        pcbY={1.1}
      />

      <resistor
        name="R_NONE"
        resistance="1k"
        footprint="0402"
        pcbX={-2}
        pcbY={0}
        pcbStyle={{ silkscreenTextPosition: "none" }}
      />
      <resistor
        name="R_CENTER"
        resistance="1k"
        footprint="0805"
        pcbX={2}
        pcbY={0}
        pcbStyle={{ silkscreenTextPosition: "centered" }}
      />
      <resistor
        name="R_OFFSET"
        resistance="1k"
        footprint="0402"
        pcbX={6}
        pcbY={0}
        pcbStyle={{ silkscreenTextPosition: { offsetX: 1.2, offsetY: -1.4 } }}
      />
    </board>,
  )

  circuit.render()

  const texts = circuit.db.pcb_silkscreen_text.list()

  const rManual = texts.find((t) => t.text === "R_MANUAL")!
  expect(rManual).toBeDefined()
  expect(rManual.anchor_position.x).toBeCloseTo(-6, 3)
  expect(rManual.anchor_position.y).toBeCloseTo(0.9, 3)

  expect(texts.find((t) => t.text === "R_NONE")).toBeUndefined()

  const rCenter = texts.find((t) => t.text === "R_CENTER")!
  expect(rCenter).toBeDefined()
  expect(rCenter.anchor_position.x).toBeCloseTo(2, 3)
  expect(rCenter.anchor_position.y).toBeCloseTo(0, 3)

  const rOffset = texts.find((t) => t.text === "R_OFFSET")!
  expect(rOffset).toBeDefined()
  expect(rOffset.anchor_position.x).toBeCloseTo(7.2, 3)
  expect(rOffset.anchor_position.y).toBeCloseTo(-1.4, 3)
})
