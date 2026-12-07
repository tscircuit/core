import { expect, test } from "bun:test"
import type { PartsEngine } from "@tscircuit/props"
import referenceResponse from "tests/fixtures/assets/datasheet-courtyard-references/smaj16a.json"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("a larger courtyard cannot certify an independent reference with a different pin pitch", async () => {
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
      <courtyardrect width={8} height={4} />
    </footprint>
  )
  const { circuit: supplier } = getTestFixture()
  supplier.add(
    <board width={12} height={10} routingDisabled>
      <diode
        name="D_SUPPLIER"
        manufacturerPartNumber="SMAJ16A"
        footprint={footprint}
      />
    </board>,
  )
  await supplier.renderUntilSettled()
  const supplierFootprint = supplier.getCircuitJson()
  const partsEngine: PartsEngine = {
    findPart: async () => ({}),
    fetchPartCircuitJson: async () => supplierFootprint,
  }
  const platformFetch: typeof fetch = Object.assign(
    async () => Response.json(referenceResponse),
    { preconnect: () => {} },
  )
  const { circuit } = getTestFixture({ platform: { platformFetch } })
  circuit.add(
    <board width={12} height={14} partsEngine={partsEngine} routingDisabled>
      <diode
        name="D_REVIEW"
        supplierPartNumbers={{ jlcpcb: ["C908195"] }}
        footprint={footprint}
        layer="bottom"
        pcbRotation={90}
      />
      <pcbnotetext
        pcbY={5.7}
        text="Local + supplier: 8 x 4 mm; reference: 7 x 3.5 mm"
        fontSize={0.3}
      />
      <pcbnotetext
        pcbY={-5.7}
        text="Different pin pitch: placement unverified, not a match or proven overlap"
        fontSize={0.25}
      />
    </board>,
  )
  await circuit.renderUntilSettled()
  const warnings = circuit.db.supplier_footprint_mismatch_warning.list()
  expect(warnings).toHaveLength(1)
  expect(warnings[0].message).toBe(
    'diode "D_REVIEW" courtyard could not be compared with datasheet SMAJ16A because its numbered pad centers do not share a rigid alignment. Check the pin layout and reference footprint; courtyard containment is unverified.',
  )
  await expect(circuit).toMatchPcbSnapshot(import.meta.path, {
    showCourtyards: true,
    layer: "bottom",
  })
})
