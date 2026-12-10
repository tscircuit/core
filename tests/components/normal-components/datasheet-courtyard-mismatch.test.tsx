import { expect, test } from "bun:test"
import { fp } from "@tscircuit/footprinter"
import type { AnyCircuitElement } from "circuit-json"
import type { DatasheetPartsEngine } from "lib/utils/footprints/fetch-datasheet-reference-footprint"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("a courtyard smaller than the datasheet reference emits a warning", async () => {
  const requestedPartNumbers: string[] = []
  const supplierFootprint = fp.string("sma_cathodepin1_anodepin2").circuitJson()
  const supplierCourtyard = supplierFootprint.find(
    (element) => element.type === "pcb_courtyard_rect",
  )!
  supplierCourtyard.width = 6.5
  supplierCourtyard.height = 1.8
  const supplierCircuitJson: AnyCircuitElement[] = [
    {
      type: "source_component",
      source_component_id: "supplier_diode",
      name: "D1",
      ftype: "simple_chip",
      manufacturer_part_number: "SMAJ16A",
    },
    ...supplierFootprint,
  ]
  const partsEngine: DatasheetPartsEngine = {
    findPart: async () => ({}),
    fetchPartCircuitJson: async () => supplierCircuitJson,
    fetchDatasheetInformation: async ({ manufacturerPartNumber }) => {
      requestedPartNumbers.push(manufacturerPartNumber)
      return {
        chipName: manufacturerPartNumber,
        footprinterString: "sma_cathodepin1_anodepin2",
      }
    },
  }
  const { circuit } = getTestFixture()
  circuit.add(
    <board width={14} height={10} partsEngine={partsEngine} routingDisabled>
      <diode
        name="D1"
        manufacturerPartNumber="SMAJ16A"
        supplierPartNumbers={{ jlcpcb: ["C_SMAJ16A"] }}
        footprint={
          <footprint>
            <smtpad
              portHints={["1"]}
              pcbX={-2}
              width={2.5}
              height={1.8}
              shape="rect"
            />
            <smtpad
              portHints={["2"]}
              pcbX={2}
              width={2.5}
              height={1.8}
              shape="rect"
            />
            <courtyardrect width={6.5} height={1.8} />
          </footprint>
        }
      />
      <pcbnoterect
        width={7}
        height={3.5}
        color="#38bdf8"
        strokeWidth={0.06}
        isStrokeDashed
      />
      <pcbnotetext
        pcbY={3}
        text="Datasheet reference (blue dashed): 7.0 x 3.5 mm"
        fontSize={0.4}
        color="#38bdf8"
      />
      <pcbnotetext
        pcbY={-3}
        text="Courtyard (magenta): 6.5 x 1.8 mm - WARNING"
        fontSize={0.4}
      />
    </board>,
  )
  await circuit.renderUntilSettled()
  const warnings = circuit.db.supplier_footprint_mismatch_warning.list()
  expect(warnings).toHaveLength(1)
  expect(warnings[0].message).toMatchInlineSnapshot(
    `"diode "D1" courtyard does not contain the reference courtyard for datasheet SMAJ16A (12.80 mm² uncovered). Review the selected package, land pattern, and courtyard allowance."`,
  )
  expect(requestedPartNumbers).toEqual(["SMAJ16A"])
  await expect(circuit).toMatchPcbSnapshot(import.meta.path, {
    showCourtyards: true,
    showPinNumbers: true,
  })
})
