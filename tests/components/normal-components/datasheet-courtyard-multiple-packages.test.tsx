import { expect, test } from "bun:test"
import { fp } from "@tscircuit/footprinter"
import type { PartsEngine } from "@tscircuit/props"
import type { AnyCircuitElement } from "circuit-json"
import tmp102 from "tests/fixtures/assets/datasheet-courtyard-references/tmp102aidrlr.json"
import tmc2209 from "tests/fixtures/assets/datasheet-courtyard-references/tmc2209-la-t.json"
import usblc6 from "tests/fixtures/assets/datasheet-courtyard-references/usblc6-2sc6.json"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

// Deliberately corrupt only the imported courtyard, preserving every real pad.
const undersizeCourtyard = (definition: string): AnyCircuitElement[] => [
  ...fp
    .string(definition)
    .circuitJson()
    .filter((elm) => !elm.type.startsWith("pcb_courtyard_")),
  {
    type: "pcb_courtyard_rect",
    pcb_courtyard_rect_id: "undersized",
    pcb_component_id: "",
    layer: "top",
    center: { x: 0, y: 0 },
    width: 1,
    height: 1,
  },
]

test("datasheet courtyards detect undersized QFN28, SOT563 and SOT23-6 imports", async () => {
  const supplierFootprints = {
    C_DRV: undersizeCourtyard(tmc2209.datasheet.footprinter_string),
    C_TEMP: undersizeCourtyard(tmp102.datasheet.footprinter_string),
    C_ESD: undersizeCourtyard(usblc6.datasheet.footprinter_string),
  }
  const originalFootprints = structuredClone(supplierFootprints)
  const partsEngine: PartsEngine = {
    findPart: async () => ({}),
    fetchPartCircuitJson: async ({ supplierPartNumber }) =>
      supplierFootprints[supplierPartNumber as keyof typeof supplierFootprints],
  }
  const requestedChips: string[] = []
  const platformFetch: typeof fetch = Object.assign(
    async (url: string | URL | Request) => {
      const chipName = new URL(String(url)).searchParams.get("chip_name")!
      requestedChips.push(chipName)
      const response = [tmp102, tmc2209, usblc6].find(
        ({ datasheet }) => datasheet.chip_name.toLowerCase() === chipName,
      )
      return Response.json(response)
    },
    { preconnect: () => {} },
  )
  const { circuit } = getTestFixture({ platform: { platformFetch } })
  circuit.add(
    <board width={26} height={14} partsEngine={partsEngine} routingDisabled>
      <chip
        name="U_DRV"
        manufacturerPartNumber="TMC2209-LA-T"
        supplierPartNumbers={{ jlcpcb: ["C_DRV"] }}
        footprint="jlcpcb:C_DRV"
        pcbX={-7}
        pcbRotation={90}
      />
      <chip
        name="U_TEMP"
        manufacturerPartNumber="TMP102AIDRLR"
        supplierPartNumbers={{ jlcpcb: ["C_TEMP"] }}
        footprint="jlcpcb:C_TEMP"
        pcbX={1}
        pcbRotation={180}
      />
      <chip
        name="U_ESD"
        manufacturerPartNumber="USBLC6-2SC6"
        supplierPartNumbers={{ jlcpcb: ["C_ESD"] }}
        footprint="jlcpcb:C_ESD"
        pcbX={8}
        pcbRotation={270}
        layer="bottom"
      />
      <pcbnotetext
        pcbY={5}
        text="Three real package references; only imported courtyards corrupted"
        fontSize={0.4}
      />
      <pcbnotetext
        pcbY={-5}
        text="QFN28 / SOT563 / SOT23-6: all three must warn"
        fontSize={0.4}
      />
    </board>,
  )
  await circuit.renderUntilSettled()
  const warnings = circuit.db.supplier_footprint_mismatch_warning.list()
  expect(warnings.map(({ message }) => message).sort()).toMatchInlineSnapshot(`
    [
      "chip "U_DRV" courtyard does not contain the reference courtyard for datasheet TMC2209-LA-T (38.69 mm² uncovered). Adjust the courtyard to contain the reference outline.",
      "chip "U_ESD" courtyard does not contain the reference courtyard for datasheet USBLC6-2SC6 (12.26 mm² uncovered). Adjust the courtyard to contain the reference outline.",
      "chip "U_TEMP" courtyard does not contain the reference courtyard for datasheet TMP102AIDRLR (3.34 mm² uncovered). Adjust the courtyard to contain the reference outline.",
    ]
  `)
  expect(warnings).toHaveLength(3)
  expect(
    warnings.every(
      ({ footprint_copper_intersection_over_union }) =>
        footprint_copper_intersection_over_union === 1,
    ),
  ).toBe(true)
  expect(requestedChips.sort()).toEqual([
    "tmc2209-la-t",
    "tmp102aidrlr",
    "usblc6-2sc6",
  ])
  expect(supplierFootprints).toEqual(originalFootprints)
  expect(circuit.db.pcb_smtpad.list()).toHaveLength(41)
  expect(circuit.db.external_footprint_load_error.list()).toHaveLength(0)
  await expect(circuit).toMatchPcbSnapshot(import.meta.path, {
    showCourtyards: true,
  })
})
