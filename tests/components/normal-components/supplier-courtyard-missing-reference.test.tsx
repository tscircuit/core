import { expect, test } from "bun:test"
import { fp } from "@tscircuit/footprinter"
import type { PartsEngine } from "@tscircuit/props"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("keeps the copper comparison working when the supplier has no reference courtyard", async () => {
  const supplierFootprint = fp
    .string("0603")
    .circuitJson()
    .filter((elm) => elm.type !== "pcb_courtyard_rect")
  const beforeCheck = structuredClone(supplierFootprint)
  const partsEngine: PartsEngine = {
    findPart: async () => ({ jlcpcb: ["C14663"] }),
    fetchPartCircuitJson: async () => supplierFootprint,
  }
  const { circuit } = getTestFixture()
  circuit.add(
    <board width={12} height={7} partsEngine={partsEngine} routingDisabled>
      <capacitor name="C1" capacitance="100nF" footprint="0603" />
      <pcbnotetext
        pcbY={2.5}
        text="Supplier has copper only: courtyard size unknown"
        fontSize={0.4}
      />
    </board>,
  )
  await circuit.renderUntilSettled()
  expect(circuit.db.supplier_footprint_mismatch_warning.list()).toHaveLength(0)
  expect(supplierFootprint).toEqual(beforeCheck)
  await expect(circuit).toMatchPcbSnapshot(import.meta.path, {
    showCourtyards: true,
  })
})
