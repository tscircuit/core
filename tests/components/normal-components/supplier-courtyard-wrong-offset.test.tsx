import { expect, test } from "bun:test"
import type { PartsEngine } from "@tscircuit/props"
import { getNema8TvsReferencePartsEngine } from "tests/fixtures/get-nema8-tvs-reference-parts-engine"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("cannot turn an offset reference courtyard around while its pins stay fixed", async () => {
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
  const beforeCheck = structuredClone(supplierFootprint)
  const partsEngine: PartsEngine = {
    ...referencePartsEngine,
    fetchPartCircuitJson: async () => supplierFootprint,
  }
  const { circuit } = getTestFixture()
  circuit.add(
    <board width={12} height={8} partsEngine={partsEngine} routingDisabled>
      <diode
        name="D_OFFSET"
        supplierPartNumbers={{ jlcpcb: ["C908195"] }}
        footprint={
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
            <courtyardrect pcbX={-0.5} width={7.4848} height={3} />
          </footprint>
        }
      />
      <pcbnotepath
        route={[
          { x: -3.2424, y: -1.5 },
          { x: 4.2424, y: -1.5 },
          { x: 4.2424, y: 1.5 },
          { x: -3.2424, y: 1.5 },
          { x: -3.2424, y: -1.5 },
        ]}
      />
      <pcbnotetext
        pcbY={3}
        text="Same pins; reference shifted right, local shifted left"
        fontSize={0.35}
      />
      <pcbnotetext
        pcbY={-3}
        text="Turning only the reference 180 deg must not hide the gap"
        fontSize={0.35}
      />
    </board>,
  )
  await circuit.renderUntilSettled()
  const warnings = circuit.db.supplier_footprint_mismatch_warning.list()
  expect(warnings).toHaveLength(1)
  expect(warnings[0].message).toMatchInlineSnapshot(
    `"diode "D_OFFSET" courtyard does not contain the reference courtyard for jlcpcb:C908195 (3.00 mm² uncovered). Adjust the courtyard to contain the reference outline."`,
  )
  expect(supplierFootprint).toEqual(beforeCheck)
  await expect(circuit).toMatchPcbSnapshot(import.meta.path, {
    showCourtyards: true,
  })
})
