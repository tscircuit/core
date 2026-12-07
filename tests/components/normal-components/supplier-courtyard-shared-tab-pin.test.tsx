import { expect, test } from "bun:test"
import type { PartsEngine } from "@tscircuit/props"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("a shared lead and tab pin does not disable courtyard checking", async () => {
  // Copper and courtyard from KiCad Package_TO_SOT_SMD:TO-252-3_TabPin2.
  // Reflect its Y-down coordinates into footprint-local mm (+X right, +Y top).
  const referenceFootprint = (
    <footprint>
      <smtpad
        portHints={["1"]}
        pcbX={-4.2}
        pcbY={2.28}
        width={2.2}
        height={1.2}
        shape="rect"
      />
      <smtpad
        portHints={["2"]}
        pcbX={-4.2}
        width={2.2}
        height={1.2}
        shape="rect"
      />
      <smtpad
        portHints={["3"]}
        pcbX={-4.2}
        pcbY={-2.28}
        width={2.2}
        height={1.2}
        shape="rect"
      />
      <smtpad
        portHints={["2"]}
        pcbX={2.1}
        width={6.4}
        height={5.8}
        shape="rect"
      />
      <courtyardrect width={11.1} height={7} />
    </footprint>
  )
  const { circuit: supplier } = getTestFixture()
  supplier.add(
    <board width={16} height={12} routingDisabled>
      <chip name="U_SUPPLIER" footprint={referenceFootprint} />
    </board>,
  )
  await supplier.renderUntilSettled()
  const supplierFootprint = supplier.getCircuitJson()
  const originalSupplier = structuredClone(supplierFootprint)
  const partsEngine: PartsEngine = {
    findPart: async () => ({ jlcpcb: ["C_EXAMPLE"] }),
    fetchPartCircuitJson: async () => supplierFootprint,
  }
  const undersizedFootprint = (
    <footprint>
      <smtpad
        portHints={["1"]}
        pcbX={-4.2}
        pcbY={2.28}
        width={2.2}
        height={1.2}
        shape="rect"
      />
      <smtpad
        portHints={["2"]}
        pcbX={-4.2}
        width={2.2}
        height={1.2}
        shape="rect"
      />
      <smtpad
        portHints={["3"]}
        pcbX={-4.2}
        pcbY={-2.28}
        width={2.2}
        height={1.2}
        shape="rect"
      />
      <smtpad
        portHints={["2"]}
        pcbX={2.1}
        width={6.4}
        height={5.8}
        shape="rect"
      />
      <courtyardrect width={11.1} height={6.5} />
    </footprint>
  )
  const { circuit } = getTestFixture()
  circuit.add(
    <board width={62} height={46} partsEngine={partsEngine} routingDisabled>
      <chip
        name="U_T0"
        footprint={undersizedFootprint}
        pcbX={-22.5}
        pcbY={15}
      />
      <chip
        name="U_T90"
        footprint={undersizedFootprint}
        pcbX={-7.5}
        pcbY={15}
        pcbRotation={90}
      />
      <chip
        name="U_T180"
        footprint={undersizedFootprint}
        pcbX={7.5}
        pcbY={15}
        pcbRotation={180}
      />
      <chip
        name="U_T270"
        footprint={undersizedFootprint}
        pcbX={22.5}
        pcbY={15}
        pcbRotation={270}
      />
      <chip
        name="U_B0"
        footprint={undersizedFootprint}
        pcbX={-22.5}
        layer="bottom"
      />
      <chip
        name="U_B90"
        footprint={undersizedFootprint}
        pcbX={-7.5}
        pcbRotation={90}
        layer="bottom"
      />
      <chip
        name="U_B180"
        footprint={undersizedFootprint}
        pcbX={7.5}
        pcbRotation={180}
        layer="bottom"
      />
      <chip
        name="U_B270"
        footprint={undersizedFootprint}
        pcbX={22.5}
        pcbRotation={270}
        layer="bottom"
      />
      <chip
        name="U_MATCH_TOP"
        footprint={referenceFootprint}
        pcbX={-15}
        pcbY={-15}
      />
      <chip
        name="U_MATCH_BOTTOM"
        footprint={referenceFootprint}
        pcbX={15}
        pcbY={-15}
        pcbRotation={270}
        layer="bottom"
      />
      <pcbnotetext
        pcbY={21}
        text="TO-252 lead + tab both pin 2; pins 1 and 3 align the courtyard"
        fontSize={0.7}
      />
      <pcbnotetext
        pcbY={7.5}
        text="6.5 mm vs 7 mm high: warn 5.55 mm² at all quarter turns on both sides"
        fontSize={0.65}
      />
      <pcbnotetext
        pcbY={-21}
        text="Full 11.1 x 7 mm courtyards below: no warning"
        fontSize={0.7}
      />
    </board>,
  )
  await circuit.renderUntilSettled()
  const warnings = circuit.db.supplier_footprint_mismatch_warning.list()
  expect(warnings).toHaveLength(8)
  expect(
    warnings
      .map(
        (warning) =>
          circuit.db.source_component.get(warning.source_component_id)!.name,
      )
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
  for (const warning of warnings) {
    expect(warning.message).toContain("5.55 mm² uncovered")
  }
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
