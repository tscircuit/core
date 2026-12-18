import { expect, test } from "bun:test"
import type { PartsEngine } from "@tscircuit/props"
import type { AnyCircuitElement } from "circuit-json"
import { compareReferenceCourtyard } from "lib/utils/footprints/compare-reference-courtyard"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

const createJlcpcb0603SupplierCircuitJson = ({
  partNumber,
  halfPitchMm,
  padWidthMm,
  padHeightMm = 0.88,
  courtyardWidthMm = 2.68,
  courtyardHeightMm = 1.38,
}: {
  partNumber: string
  halfPitchMm: number
  padWidthMm: number
  padHeightMm?: number
  courtyardWidthMm?: number
  courtyardHeightMm?: number
}): AnyCircuitElement[] => [
  {
    type: "source_component",
    source_component_id: `supplier_${partNumber}`,
    name: partNumber,
    ftype: "simple_resistor",
    resistance: 10_000,
  },
  {
    type: "pcb_smtpad",
    pcb_smtpad_id: `${partNumber}_pad1`,
    shape: "rect",
    x: -halfPitchMm,
    y: 0,
    width: padWidthMm,
    height: padHeightMm,
    layer: "top",
    port_hints: ["1"],
  },
  {
    type: "pcb_smtpad",
    pcb_smtpad_id: `${partNumber}_pad2`,
    shape: "rect",
    x: halfPitchMm,
    y: 0,
    width: padWidthMm,
    height: padHeightMm,
    layer: "top",
    port_hints: ["2"],
  },
  {
    type: "pcb_courtyard_rect",
    pcb_courtyard_rect_id: `${partNumber}_courtyard`,
    pcb_component_id: `${partNumber}_pcb_component`,
    center: { x: 0, y: 0 },
    width: courtyardWidthMm,
    height: courtyardHeightMm,
    layer: "top",
  },
]

const createJlcpcbPassivePartsEngine = (): PartsEngine => {
  const partsByNumber: Record<string, AnyCircuitElement[]> = {
    // EasyEDA R0603 (C25804): pin centres at x = ±0.7535 mm (1.507 mm pitch)
    C25804: createJlcpcb0603SupplierCircuitJson({
      partNumber: "C25804",
      halfPitchMm: 0.7535,
      padWidthMm: 0.76,
    }),
    // EasyEDA C0603 (C14663): pin centres at x = ±0.700 mm (1.40 mm pitch)
    C14663: createJlcpcb0603SupplierCircuitJson({
      partNumber: "C14663",
      halfPitchMm: 0.7,
      padWidthMm: 0.86,
    }),
  }
  return {
    findPart: async () => ({}),
    fetchPartCircuitJson: async ({ supplierPartNumber }) =>
      supplierPartNumber ? partsByNumber[supplierPartNumber] : undefined,
  }
}

test("0603 passives with JLCPCB C25804 and C14663 supplier parts emit no footprint mismatch warning", async () => {
  const partsEngine = createJlcpcbPassivePartsEngine()
  const { circuit } = getTestFixture()
  circuit.add(
    <board width="20mm" height="20mm" partsEngine={partsEngine} routingDisabled>
      <resistor
        name="R1"
        resistance="10k"
        footprint="0603"
        supplierPartNumbers={{ jlcpcb: ["C25804"] }}
      />
      <capacitor
        name="C1"
        capacitance="100nF"
        footprint="0603"
        pcbX={5}
        supplierPartNumbers={{ jlcpcb: ["C14663"] }}
      />
      <resistor
        name="R2"
        resistance="10k"
        footprint="0603"
        pcbX={-5}
        pcbY={4}
        pcbRotation={90}
        supplierPartNumbers={{ jlcpcb: ["C25804"] }}
      />
      <capacitor
        name="C2"
        capacitance="100nF"
        footprint="0603"
        pcbX={5}
        pcbY={4}
        layer="bottom"
        supplierPartNumbers={{ jlcpcb: ["C14663"] }}
      />
    </board>,
  )

  await circuit.renderUntilSettled()
  expect(circuit.db.supplier_footprint_mismatch_warning.list()).toHaveLength(0)
})

test("0603 passive with JLCPCB C25804 still warns when its courtyard fails to contain the supplier courtyard", async () => {
  const partsEngine = createJlcpcbPassivePartsEngine()
  const { circuit } = getTestFixture()
  circuit.add(
    <board width="20mm" height="20mm" partsEngine={partsEngine} routingDisabled>
      <resistor
        name="R1"
        resistance="10k"
        supplierPartNumbers={{ jlcpcb: ["C25804"] }}
        footprint={
          <footprint>
            <smtpad
              portHints={["1"]}
              pcbX={-0.825}
              width={0.8}
              height={0.95}
              shape="rect"
            />
            <smtpad
              portHints={["2"]}
              pcbX={0.825}
              width={0.8}
              height={0.95}
              shape="rect"
            />
            {/* 2.0 x 2.0 = 4.00 mm² has MORE area than C25804's 2.68 x 1.38 = 3.70 mm²,
                so scalar area comparison alone would miss the 0.94 mm² horizontal protrusion */}
            <courtyardrect width={2.0} height={2.0} />
          </footprint>
        }
      />
    </board>,
  )

  await circuit.renderUntilSettled()
  const warnings = circuit.db.supplier_footprint_mismatch_warning.list()
  expect(warnings).toHaveLength(1)
  expect(warnings[0].message).toContain(
    "0.94 mm² of the jlcpcb:C25804 reference courtyard lies outside this footprint's courtyard.",
  )
})

test("mismatched pin positions beyond pad tolerance do not claim rigid alignment, do not warn when uncoveredArea is 0, and still warn when courtyard area is smaller", async () => {
  const createSixPinFootprint = ({
    swapPin3And6,
    courtyardSize,
  }: {
    swapPin3And6: boolean
    courtyardSize: number
  }): AnyCircuitElement[] => [
    {
      type: "pcb_smtpad",
      pcb_smtpad_id: "p1",
      shape: "rect",
      x: -1.5,
      y: 1.27,
      width: 0.8,
      height: 0.5,
      layer: "top",
      port_hints: ["1"],
    },
    {
      type: "pcb_smtpad",
      pcb_smtpad_id: "p2",
      shape: "rect",
      x: -1.5,
      y: 0,
      width: 0.8,
      height: 0.5,
      layer: "top",
      port_hints: ["2"],
    },
    {
      type: "pcb_smtpad",
      pcb_smtpad_id: "p3",
      shape: "rect",
      x: swapPin3And6 ? 1.5 : -1.5,
      y: swapPin3And6 ? 1.27 : -1.27,
      width: 0.8,
      height: 0.5,
      layer: "top",
      port_hints: ["3"],
    },
    {
      type: "pcb_smtpad",
      pcb_smtpad_id: "p4",
      shape: "rect",
      x: 1.5,
      y: -1.27,
      width: 0.8,
      height: 0.5,
      layer: "top",
      port_hints: ["4"],
    },
    {
      type: "pcb_smtpad",
      pcb_smtpad_id: "p5",
      shape: "rect",
      x: 1.5,
      y: 0,
      width: 0.8,
      height: 0.5,
      layer: "top",
      port_hints: ["5"],
    },
    {
      type: "pcb_smtpad",
      pcb_smtpad_id: "p6",
      shape: "rect",
      x: swapPin3And6 ? -1.5 : 1.5,
      y: swapPin3And6 ? -1.27 : 1.27,
      width: 0.8,
      height: 0.5,
      layer: "top",
      port_hints: ["6"],
    },
    {
      type: "pcb_courtyard_rect",
      pcb_courtyard_rect_id: "cr",
      pcb_component_id: "c",
      center: { x: 0, y: 0 },
      width: courtyardSize,
      height: courtyardSize,
      layer: "top",
    },
  ]

  const reference = createSixPinFootprint({
    swapPin3And6: false,
    courtyardSize: 4,
  })
  const swappedEqualArea = createSixPinFootprint({
    swapPin3And6: true,
    courtyardSize: 4,
  })
  const swappedSmallerArea = createSixPinFootprint({
    swapPin3And6: true,
    courtyardSize: 3,
  })

  expect(compareReferenceCourtyard(swappedEqualArea, reference)).toEqual({
    hasRigidPinAlignment: false,
    uncoveredArea: 0,
  })
  expect(compareReferenceCourtyard(swappedSmallerArea, reference)).toEqual({
    hasRigidPinAlignment: false,
    uncoveredArea: 7,
  })

  const partsEngine: PartsEngine = {
    findPart: async () => ({}),
    fetchPartCircuitJson: async () => reference,
  }
  const renderSixPinFootprint = (courtyardSize: number) => (
    <footprint>
      <smtpad
        portHints={["1"]}
        pcbX={-1.5}
        pcbY={1.27}
        width={0.8}
        height={0.5}
        shape="rect"
      />
      <smtpad
        portHints={["2"]}
        pcbX={-1.5}
        pcbY={0}
        width={0.8}
        height={0.5}
        shape="rect"
      />
      <smtpad
        portHints={["3"]}
        pcbX={1.5}
        pcbY={1.27}
        width={0.8}
        height={0.5}
        shape="rect"
      />
      <smtpad
        portHints={["4"]}
        pcbX={1.5}
        pcbY={-1.27}
        width={0.8}
        height={0.5}
        shape="rect"
      />
      <smtpad
        portHints={["5"]}
        pcbX={1.5}
        pcbY={0}
        width={0.8}
        height={0.5}
        shape="rect"
      />
      <smtpad
        portHints={["6"]}
        pcbX={-1.5}
        pcbY={-1.27}
        width={0.8}
        height={0.5}
        shape="rect"
      />
      <courtyardrect width={courtyardSize} height={courtyardSize} />
    </footprint>
  )

  const { circuit } = getTestFixture()
  circuit.add(
    <board width="30mm" height="20mm" partsEngine={partsEngine} routingDisabled>
      <chip
        name="U_OK_AREA"
        pcbX={-6}
        supplierPartNumbers={{ jlcpcb: ["C_6PIN"] }}
        footprint={renderSixPinFootprint(4.5)}
      />
      <chip
        name="U_SMALL_AREA"
        pcbX={6}
        supplierPartNumbers={{ jlcpcb: ["C_6PIN"] }}
        footprint={renderSixPinFootprint(3)}
      />
    </board>,
  )

  await circuit.renderUntilSettled()
  const warnings = circuit.db.supplier_footprint_mismatch_warning.list()
  expect(warnings).toHaveLength(1)
  expect(warnings[0].message).toContain('chip "U_SMALL_AREA"')
  expect(warnings[0].message).toContain(
    "the courtyard has 7.00 mm² less area than the jlcpcb:C_6PIN reference courtyard",
  )
})
