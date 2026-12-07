import { expect, test } from "bun:test"
import type { PartsEngine } from "@tscircuit/props"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("asymmetric plated-hole copper cannot move the courtyard alignment", async () => {
  const referencePadOutline = [
    { x: -0.7, y: -0.6 },
    { x: 0.7, y: -0.6 },
    { x: 0.7, y: 0.6 },
    { x: -0.7, y: 0.6 },
  ]
  const widerPadOutline = [
    { x: -0.7, y: -0.6 },
    { x: 1.1, y: -0.6 },
    { x: 1.1, y: 0.6 },
    { x: -0.7, y: 0.6 },
  ]
  const { circuit: supplier } = getTestFixture()
  supplier.add(
    <board width={10} height={8} routingDisabled>
      <chip
        name="U_REFERENCE"
        footprint={
          <footprint>
            <platedhole
              portHints={["1"]}
              pcbX={-1.5}
              shape="hole_with_polygon_pad"
              holeShape="circle"
              holeDiameter={0.6}
              holeOffsetX={0}
              holeOffsetY={0}
              padOutline={referencePadOutline}
            />
            <platedhole
              portHints={["2"]}
              pcbX={1.5}
              shape="hole_with_polygon_pad"
              holeShape="circle"
              holeDiameter={0.6}
              holeOffsetX={0}
              holeOffsetY={0}
              padOutline={referencePadOutline}
            />
            <courtyardrect width={5.2} height={3} />
          </footprint>
        }
      />
    </board>,
  )
  await supplier.renderUntilSettled()
  const supplierFootprint = supplier.getCircuitJson()
  const originalSupplier = structuredClone(supplierFootprint)
  const partsEngine: PartsEngine = {
    findPart: async () => ({ jlcpcb: ["C_EXAMPLE"] }),
    fetchPartCircuitJson: async () => supplierFootprint,
  }
  const matchingFootprint = (
    <footprint>
      <platedhole
        portHints={["1"]}
        pcbX={-1.5}
        shape="hole_with_polygon_pad"
        holeShape="circle"
        holeDiameter={0.6}
        holeOffsetX={0}
        holeOffsetY={0}
        padOutline={widerPadOutline}
      />
      <platedhole
        portHints={["2"]}
        pcbX={1.5}
        shape="hole_with_polygon_pad"
        holeShape="circle"
        holeDiameter={0.6}
        holeOffsetX={0}
        holeOffsetY={0}
        padOutline={widerPadOutline}
      />
      <courtyardrect width={5.2} height={3} />
    </footprint>
  )
  const shiftedFootprint = (
    <footprint>
      <platedhole
        portHints={["1"]}
        pcbX={-1.5}
        shape="hole_with_polygon_pad"
        holeShape="circle"
        holeDiameter={0.6}
        holeOffsetX={0}
        holeOffsetY={0}
        padOutline={widerPadOutline}
      />
      <platedhole
        portHints={["2"]}
        pcbX={1.5}
        shape="hole_with_polygon_pad"
        holeShape="circle"
        holeDiameter={0.6}
        holeOffsetX={0}
        holeOffsetY={0}
        padOutline={widerPadOutline}
      />
      <courtyardrect pcbX={0.2} width={5.2} height={3} />
    </footprint>
  )
  const { circuit } = getTestFixture()
  circuit.add(
    <board width={34} height={28} partsEngine={partsEngine} routingDisabled>
      <chip name="U_T0" footprint={shiftedFootprint} pcbX={-12} pcbY={8} />
      <chip
        name="U_T90"
        footprint={shiftedFootprint}
        pcbX={-4}
        pcbY={8}
        pcbRotation={90}
      />
      <chip
        name="U_T180"
        footprint={shiftedFootprint}
        pcbX={4}
        pcbY={8}
        pcbRotation={180}
      />
      <chip
        name="U_T270"
        footprint={shiftedFootprint}
        pcbX={12}
        pcbY={8}
        pcbRotation={270}
      />
      <chip
        name="U_B0"
        footprint={shiftedFootprint}
        pcbX={-12}
        layer="bottom"
      />
      <chip
        name="U_B90"
        footprint={shiftedFootprint}
        pcbX={-4}
        pcbRotation={90}
        layer="bottom"
      />
      <chip
        name="U_B180"
        footprint={shiftedFootprint}
        pcbX={4}
        pcbRotation={180}
        layer="bottom"
      />
      <chip
        name="U_B270"
        footprint={shiftedFootprint}
        pcbX={12}
        pcbRotation={270}
        layer="bottom"
      />
      <chip
        name="U_MATCH_TOP"
        footprint={matchingFootprint}
        pcbX={-8}
        pcbY={-8}
      />
      <chip
        name="U_MATCH_BOTTOM"
        footprint={matchingFootprint}
        pcbX={8}
        pcbY={-8}
        pcbRotation={270}
        layer="bottom"
      />
      <pcbnotetext
        pcbY={12.5}
        text="Same hole anchors; copper extended 0.4 mm to one side"
        fontSize={0.4}
      />
      <pcbnotetext
        pcbY={4}
        text="Courtyards shifted 0.2 mm: warn 0.60 mm² at all quarter turns on both sides"
        fontSize={0.35}
      />
      <pcbnotetext
        pcbY={-12.5}
        text="Unchanged courtyards below: no warning despite wider copper"
        fontSize={0.4}
      />
    </board>,
  )
  await circuit.renderUntilSettled()
  const warnings = circuit.db.supplier_footprint_mismatch_warning.list()
  expect(
    warnings
      .map((w) => circuit.db.source_component.get(w.source_component_id)!.name)
      .sort(),
  ).toEqual([
    "U_B0",
    "U_B180",
    "U_B270",
    "U_B90",
    "U_T0",
    "U_T180",
    "U_T270",
    "U_T90",
  ])
  for (const warning of warnings)
    expect(warning.message).toContain("0.60 mm² uncovered")
  expect(supplierFootprint).toEqual(originalSupplier)
  await expect(circuit).toMatchPcbSnapshot(import.meta.path, {
    showCourtyards: true,
    showPinNumbers: true,
  })
  await expect(circuit).toMatchPcbSnapshot(
    import.meta.path.replace(".test.tsx", "-bottom.test.tsx"),
    { showCourtyards: true, showPinNumbers: true, layer: "bottom" },
  )
})
