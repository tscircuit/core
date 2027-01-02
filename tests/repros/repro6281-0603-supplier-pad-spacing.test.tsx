import { expect, test } from "bun:test"
import { fp } from "@tscircuit/footprinter"
import type { PartsEngine } from "@tscircuit/props"
import type { AnyCircuitElement } from "circuit-json"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test.failing(
  "0603 pad spacing alone does not trigger a supplier mismatch",
  async () => {
    const { circuit } = getTestFixture()
    // Model C25804's 1.507 mm pitch while keeping the same 0603 courtyard.
    const reference = fp.string("0603").circuitJson() as AnyCircuitElement[]
    for (const element of reference) {
      if (element.type === "pcb_smtpad")
        element.x = Math.sign(element.x) * 0.7535
    }
    const partsEngine: PartsEngine = {
      findPart: async () => ({ jlcpcb: ["C25804"] }),
      fetchPartCircuitJson: async () => reference,
    }
    circuit.add(
      <board width={16} height={8} routingDisabled partsEngine={partsEngine}>
        <resistor
          name="R1"
          resistance="10k"
          footprint="0603"
          supplierPartNumbers={{ jlcpcb: ["C25804"] }}
        />
        <pcbnotetext
          text="0603 pitch 1.65 mm / C25804 pitch 1.507 mm"
          pcbY={2.5}
          fontSize={0.36}
        />
      </board>,
    )
    await circuit.renderUntilSettled()

    const warnings = circuit.db.supplier_footprint_mismatch_warning.list()
    circuit.db.pcb_note_text.insert({
      font: "tscircuit2024",
      text: `Supplier mismatch warnings: ${warnings.length}`,
      anchor_position: { x: 0, y: -2.5 },
      anchor_alignment: "center",
      font_size: 0.4,
      layer: "top",
    })
    await expect(circuit).toMatchPcbSnapshot(import.meta.path, {
      showCourtyards: true,
      showPinNumbers: true,
    })
    expect(warnings).toHaveLength(0)
  },
)
