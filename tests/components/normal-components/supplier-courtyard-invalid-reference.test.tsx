import { expect, test } from "bun:test"
import { fp } from "@tscircuit/footprinter"
import type { PartsEngine } from "@tscircuit/props"
import type { AnyCircuitElement } from "circuit-json"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("malformed reference courtyard does not report a valid supplier part as missing", async () => {
  const supplierFootprint: AnyCircuitElement[] = [
    ...fp
      .string("0603")
      .circuitJson()
      .filter((elm) => elm.type !== "pcb_courtyard_rect"),
    {
      type: "pcb_courtyard_outline",
      pcb_courtyard_outline_id: "open_reference_courtyard",
      pcb_component_id: "supplier_capacitor",
      layer: "top",
      outline: [
        { x: -1, y: -1 },
        { x: 1, y: -1 },
      ],
    },
  ]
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
        text="Supplier copper is valid; reference courtyard is open"
        fontSize={0.35}
      />
    </board>,
  )
  await circuit.renderUntilSettled()
  expect(circuit.db.source_part_not_found_warning.list()).toHaveLength(0)
  expect(circuit.db.supplier_footprint_mismatch_warning.list()).toHaveLength(0)
  await expect(circuit).toMatchPcbSnapshot(import.meta.path, {
    showCourtyards: true,
  })
})
