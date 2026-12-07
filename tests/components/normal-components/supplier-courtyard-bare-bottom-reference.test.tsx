import { expect, test } from "bun:test"
import type { PartsEngine } from "@tscircuit/props"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("bare bottom-authored supplier and datasheet references are checked on both board sides", async () => {
  const referenceFootprint = (
    <footprint originalLayer="bottom">
      <smtpad
        portHints={["1"]}
        pcbX={-1}
        pcbY={1}
        width={0.8}
        height={0.8}
        shape="rect"
      />
      <smtpad
        portHints={["2"]}
        pcbX={-1}
        pcbY={-1}
        width={0.8}
        height={0.8}
        shape="rect"
      />
      <smtpad
        portHints={["3"]}
        pcbX={1}
        width={0.8}
        height={0.8}
        shape="rect"
      />
      <courtyardoutline
        layer="bottom"
        outline={[
          { x: -2, y: -1.6 },
          { x: 2, y: -1.6 },
          { x: 2, y: 1 },
          { x: 1.4, y: 1.6 },
          { x: -2, y: 1.6 },
        ]}
      />
    </footprint>
  )
  const { circuit: supplier } = getTestFixture()
  supplier.add(
    <board width={10} height={8} routingDisabled>
      <chip name="U_REFERENCE" layer="bottom" footprint={referenceFootprint} />
    </board>,
  )
  await supplier.renderUntilSettled()
  // Library footprints can contain primitives without a pcb_component record.
  const supplierFootprint = supplier
    .getCircuitJson()
    .filter(
      (e) => e.type === "pcb_smtpad" || e.type.startsWith("pcb_courtyard_"),
    )
  const originalSupplier = structuredClone(supplierFootprint)
  const partsEngine: PartsEngine = {
    findPart: async () => ({ jlcpcb: ["C_EXAMPLE"] }),
    fetchPartCircuitJson: async () => supplierFootprint,
  }
  const platformFetch: typeof fetch = Object.assign(
    async () =>
      Response.json({
        datasheet: {
          datasheet_id: "6d305783-1c15-4e90-8ffb-aed7fb665224",
          chip_name: "TEST_BOTTOM_REFERENCE",
          datasheet_pdf_urls: ["https://example.com/test-bottom-reference.pdf"],
          footprinter_string: "test_reference:Package:TEST_BOTTOM_REFERENCE",
          pin_attributes: null,
        },
      }),
    { preconnect: () => {} },
  )
  const undersizedFootprint = (
    <footprint originalLayer="bottom">
      <smtpad
        portHints={["1"]}
        pcbX={-1}
        pcbY={1}
        width={0.8}
        height={0.8}
        shape="rect"
      />
      <smtpad
        portHints={["2"]}
        pcbX={-1}
        pcbY={-1}
        width={0.8}
        height={0.8}
        shape="rect"
      />
      <smtpad
        portHints={["3"]}
        pcbX={1}
        width={0.8}
        height={0.8}
        shape="rect"
      />
      <courtyardrect layer="bottom" width={4} height={1} />
    </footprint>
  )
  const requestedFootprintNames: string[] = []
  const { circuit } = getTestFixture({
    platform: {
      platformFetch,
      footprintLibraryMap: {
        test_reference: async (footprintName) => {
          requestedFootprintNames.push(footprintName)
          return { footprintCircuitJson: supplierFootprint }
        },
      },
    },
  })
  circuit.add(
    <board width={30} height={24} partsEngine={partsEngine} routingDisabled>
      <chip
        name="U_T0"
        manufacturerPartNumber="TEST_BOTTOM_REFERENCE"
        footprint={undersizedFootprint}
        pcbX={-10.5}
        pcbY={7}
      />
      <chip
        name="U_T90"
        footprint={undersizedFootprint}
        pcbX={-3.5}
        pcbY={7}
        pcbRotation={90}
      />
      <chip
        name="U_T180"
        footprint={undersizedFootprint}
        pcbX={3.5}
        pcbY={7}
        pcbRotation={180}
      />
      <chip
        name="U_T270"
        footprint={undersizedFootprint}
        pcbX={10.5}
        pcbY={7}
        pcbRotation={270}
      />
      <chip
        name="U_B0"
        manufacturerPartNumber="TEST_BOTTOM_REFERENCE"
        footprint={undersizedFootprint}
        pcbX={-10.5}
        layer="bottom"
      />
      <chip
        name="U_B90"
        footprint={undersizedFootprint}
        pcbX={-3.5}
        pcbRotation={90}
        layer="bottom"
      />
      <chip
        name="U_B180"
        footprint={undersizedFootprint}
        pcbX={3.5}
        pcbRotation={180}
        layer="bottom"
      />
      <chip
        name="U_B270"
        footprint={undersizedFootprint}
        pcbX={10.5}
        pcbRotation={270}
        layer="bottom"
      />
      <chip
        name="U_MATCH_TOP"
        footprint={referenceFootprint}
        pcbX={-7}
        pcbY={-7}
      />
      <chip
        name="U_MATCH_BOTTOM"
        footprint={referenceFootprint}
        pcbX={7}
        pcbY={-7}
        pcbRotation={270}
        layer="bottom"
      />
      <pcbnotetext
        pcbY={10.5}
        text="Bottom-authored reference: primitives only, no component metadata"
        fontSize={0.4}
      />
      <pcbnotetext
        pcbY={3.5}
        text="Small courtyards: warn 8.62 mm² at all quarter turns on both sides"
        fontSize={0.4}
      />
      <pcbnotetext
        pcbY={-10.5}
        text="Matching asymmetric courtyards below: no warning"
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
    expect(warning.message).toContain("8.62 mm² uncovered")
  expect(
    warnings.filter((w) =>
      w.message.includes("datasheet TEST_BOTTOM_REFERENCE"),
    ),
  ).toHaveLength(2)
  expect(requestedFootprintNames).toEqual([
    "Package:TEST_BOTTOM_REFERENCE",
    "Package:TEST_BOTTOM_REFERENCE",
  ])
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
