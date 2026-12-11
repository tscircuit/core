import { expect, test } from "bun:test"
import { fp } from "@tscircuit/footprinter"
import type { AnyCircuitElement } from "circuit-json"
import type { DatasheetPartsEngine } from "lib/utils/footprints/fetch-datasheet-reference-footprint"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("a courtyard matching the datasheet reference emits no warning", async () => {
  const requestedPartNumbers: string[] = []
  const supplierCircuitJson: AnyCircuitElement[] = [
    {
      type: "source_component",
      source_component_id: "supplier_diode",
      name: "D1",
      ftype: "simple_chip",
      manufacturer_part_number: "SMAJ16A",
    },
    ...fp.string("sma_cathodepin1_anodepin2").circuitJson(),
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
        footprint="sma_cathodepin1_anodepin2"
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
        text="Courtyard (magenta): 7.0 x 3.5 mm - NO WARNING"
        fontSize={0.4}
      />
    </board>,
  )
  await circuit.renderUntilSettled()
  expect(circuit.db.supplier_footprint_mismatch_warning.list()).toHaveLength(0)
  expect(requestedPartNumbers).toEqual(["SMAJ16A"])
  await expect(circuit).toMatchPcbSnapshot(import.meta.path, {
    showCourtyards: true,
    showPinNumbers: true,
  })
})
