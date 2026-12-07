import { expect, test } from "bun:test"
import { fp } from "@tscircuit/footprinter"
import type { PartsEngine } from "@tscircuit/props"
import referenceResponse from "tests/fixtures/assets/datasheet-courtyard-references/smaj16a.json"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("an independent datasheet reference detects identical undersized local and supplier courtyards", async () => {
  const footprint = (
    <footprint>
      <smtpad
        portHints={["1"]}
        pcbX={-2.3174}
        width={1.85}
        height={1.7202}
        shape="rect"
      />
      <smtpad
        portHints={["2"]}
        pcbX={2.3174}
        width={1.85}
        height={1.7202}
        shape="rect"
      />
      <courtyardrect width={6.4848} height={1.7202} />
    </footprint>
  )
  const { circuit: supplier } = getTestFixture()
  supplier.add(
    <board width={12} height={9} routingDisabled>
      <diode
        name="D_SUPPLIER"
        manufacturerPartNumber="SMAJ16A"
        footprint={footprint}
      />
    </board>,
  )
  await supplier.renderUntilSettled()
  const supplierCircuitJson = supplier.getCircuitJson()
  const originalSupplier = structuredClone(supplierCircuitJson)
  const partsEngine: PartsEngine = {
    findPart: async () => ({ jlcpcb: ["C908195"] }),
    fetchPartCircuitJson: async () => supplierCircuitJson,
  }
  const requestedUrls: string[] = []
  const platformFetch: typeof fetch = Object.assign(
    async (url: string | URL | Request) => {
      requestedUrls.push(String(url))
      return Response.json(referenceResponse)
    },
    { preconnect: () => {} },
  )
  const { circuit } = getTestFixture({ platform: { platformFetch } })
  circuit.add(
    <board width={12} height={9} partsEngine={partsEngine} routingDisabled>
      <diode
        name="D_VM_TVS"
        supplierPartNumbers={{ jlcpcb: ["C908195"] }}
        footprint={footprint}
      />
      <pcbnoterect width={7} height={3.5} />
      <pcbnotetext
        pcbY={3.3}
        text="Datasheet reference: 7.00 x 3.50 mm"
        fontSize={0.4}
      />
      <pcbnotetext
        pcbY={-3.3}
        text="Local AND supplier: 6.48 x 1.72 mm; must warn"
        fontSize={0.35}
      />
    </board>,
  )
  await circuit.renderUntilSettled()
  const warnings = circuit.db.supplier_footprint_mismatch_warning.list()
  expect(warnings).toHaveLength(1)
  expect(warnings[0].footprint_copper_intersection_over_union).toBe(1)
  expect(warnings[0].message).toMatchInlineSnapshot(
    `"diode "D_VM_TVS" courtyard is too small to contain the reference courtyard for datasheet SMAJ16A (at least 13.34 mm² uncovered by area). Its numbered pad centers do not share a rigid alignment with the reference; check the pin layout before comparing placement."`,
  )
  expect(requestedUrls).toEqual([
    "https://api.tscircuit.com/datasheets/get?chip_name=smaj16a",
  ])
  expect(supplierCircuitJson).toEqual(originalSupplier)
  expect(
    circuit.db.pcb_smtpad
      .list()
      .filter((pad) => pad.shape === "rect")
      .map(({ x, y, width, height }) => ({ x, y, width, height })),
  ).toEqual([
    { x: -2.3174, y: 0, width: 1.85, height: 1.7202 },
    { x: 2.3174, y: 0, width: 1.85, height: 1.7202 },
  ])
  expect(
    fp
      .string(referenceResponse.datasheet.footprinter_string)
      .circuitJson()
      .filter((elm) => elm.type === "pcb_courtyard_rect"),
  ).toMatchObject([{ width: 7, height: 3.5 }])
  await expect(circuit).toMatchPcbSnapshot(import.meta.path, {
    showCourtyards: true,
  })
})
