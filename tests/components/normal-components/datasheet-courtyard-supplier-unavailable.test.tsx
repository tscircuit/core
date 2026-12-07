import { expect, test } from "bun:test"
import type { PartsEngine } from "@tscircuit/props"
import referenceResponse from "tests/fixtures/assets/datasheet-courtyard-references/smaj16a.json"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("known datasheet geometry is checked even without supplier geometry or a supplier number", async () => {
  const partsEngine: PartsEngine = {
    findPart: async () => ({}),
    fetchPartCircuitJson: async ({ supplierPartNumber }) => {
      if (supplierPartNumber === "C_REJECT")
        throw new Error("Supplier unavailable")
      return undefined
    },
  }
  let requests = 0
  const platformFetch: typeof fetch = Object.assign(
    async () => {
      requests++
      return Response.json(referenceResponse)
    },
    { preconnect: () => {} },
  )
  const footprint = (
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
  )
  const { circuit } = getTestFixture({ platform: { platformFetch } })
  circuit.add(
    <board width={30} height={10} partsEngine={partsEngine} routingDisabled>
      <diode
        name="D_EMPTY_SUPPLIER"
        manufacturerPartNumber="SMAJ16A"
        supplierPartNumbers={{ jlcpcb: ["C908195"] }}
        footprint={footprint}
        pcbX={-10}
      />
      <diode
        name="D_MPN_ONLY"
        manufacturerPartNumber="SMAJ16A"
        footprint={footprint}
        pcbX={0}
      />
      <diode
        name="D_REJECTED_SUPPLIER"
        manufacturerPartNumber="SMAJ16A"
        supplierPartNumbers={{ jlcpcb: ["C_REJECT"] }}
        footprint={footprint}
        pcbX={10}
      />
      <pcbnotetext
        pcbY={3.5}
        text="Empty supplier response / no supplier number / rejected lookup"
        fontSize={0.4}
      />
      <pcbnotetext
        pcbY={-3.5}
        text="All three narrow courtyards must warn from the datasheet"
        fontSize={0.4}
      />
    </board>,
  )
  await circuit.renderUntilSettled()
  const warnings = circuit.db.supplier_footprint_mismatch_warning.list()
  expect(warnings).toHaveLength(3)
  expect(
    warnings.every(({ message }) =>
      message.includes("datasheet SMAJ16A (12.80 mm² uncovered)"),
    ),
  ).toBe(true)
  expect(
    warnings.every(
      ({ footprint_copper_intersection_over_union }) =>
        footprint_copper_intersection_over_union === 1,
    ),
  ).toBe(true)
  expect(requests).toBe(1)
  expect(circuit.db.source_part_not_found_warning.list()).toHaveLength(1)
  await expect(circuit).toMatchPcbSnapshot(import.meta.path, {
    showCourtyards: true,
  })
})
