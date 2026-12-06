import { expect, test } from "bun:test"
import type { PartsEngine } from "@tscircuit/props"
import { getNema8TvsReferencePartsEngine } from "tests/fixtures/get-nema8-tvs-reference-parts-engine"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("accepts a rotated reference only when the numbered pins rotate with it", async () => {
  const referencePartsEngine = await getNema8TvsReferencePartsEngine()
  const supplierFootprint = structuredClone(
    await referencePartsEngine.fetchPartCircuitJson!({
      supplierPartNumber: "C908195",
    }),
  )!
  const referenceCourtyard = supplierFootprint.find(
    (elm) => elm.type === "pcb_courtyard_rect",
  )!
  referenceCourtyard.center.x = 0.5
  referenceCourtyard.width = 7.4848
  const partsEngine: PartsEngine = {
    ...referencePartsEngine,
    fetchPartCircuitJson: async () => supplierFootprint,
  }
  const { circuit } = getTestFixture()
  circuit.add(
    <board width={12} height={12} partsEngine={partsEngine} routingDisabled>
      <diode
        name="D_FRAME"
        layer="bottom"
        pcbRotation={90}
        supplierPartNumbers={{ jlcpcb: ["C908195"] }}
        footprint={
          <footprint>
            <smtpad
              portHints={["1"]}
              pcbX={2.3174}
              width={1.85}
              height={1.7202}
              shape="rect"
            />
            <smtpad
              portHints={["2"]}
              pcbX={-2.3174}
              width={1.85}
              height={1.7202}
              shape="rect"
            />
            <courtyardrect pcbX={-0.5} width={7.4848} height={3} />
          </footprint>
        }
      />
      <pcbnotetext
        pcbY={5.2}
        text="Footprint frame: reference pin 1 left, local pin 1 right"
        fontSize={0.35}
      />
      <pcbnotetext
        pcbY={-5.2}
        text="Bottom at 90 deg; pins and offset courtyard turn together"
        fontSize={0.35}
      />
    </board>,
  )
  await circuit.renderUntilSettled()
  expect(circuit.db.supplier_footprint_mismatch_warning.list()).toHaveLength(0)
  await expect(circuit).toMatchPcbSnapshot(import.meta.path, {
    showCourtyards: true,
    showPinNumbers: true,
    layer: "bottom",
  })
})
