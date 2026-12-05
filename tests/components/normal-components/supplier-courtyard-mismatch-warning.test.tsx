import { expect, test } from "bun:test"
import { getNema8TvsReferencePartsEngine } from "tests/fixtures/get-nema8-tvs-reference-parts-engine"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("warns about the NEMA8 pad-only courtyard even when the supplier copper matches", async () => {
  const partsEngine = await getNema8TvsReferencePartsEngine()
  const { circuit } = getTestFixture()
  circuit.add(
    <board width={12} height={9} partsEngine={partsEngine} routingDisabled>
      <diode
        name="D_VM_TVS"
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
            <courtyardrect width={6.4848} height={1.7202} />
          </footprint>
        }
      />
      <pcbnotepath
        route={[
          { x: -3.2424, y: -1.5 },
          { x: 3.2424, y: -1.5 },
          { x: 3.2424, y: 1.5 },
          { x: -3.2424, y: 1.5 },
          { x: -3.2424, y: -1.5 },
        ]}
      />
      <pcbnotetext
        pcbY={3.3}
        text="Reference: 6.48 x 3.00 mm; local: 6.48 x 1.72 mm"
        fontSize={0.35}
      />
      <pcbnotetext
        pcbY={-3.3}
        text="Same copper; smaller local courtyard must warn"
        fontSize={0.35}
      />
    </board>,
  )
  await circuit.renderUntilSettled()
  const warnings = circuit.db.supplier_footprint_mismatch_warning.list()
  expect(warnings).toHaveLength(1)
  expect(warnings[0].footprint_copper_intersection_over_union).toBe(1)
  expect(warnings[0].message).toMatchInlineSnapshot(
    `"diode "D_VM_TVS" courtyard is smaller than the reference courtyard for jlcpcb:C908195 (8.30 mm² uncovered). Enlarge the courtyard to contain the reference outline."`,
  )
  await expect(circuit).toMatchPcbSnapshot(import.meta.path, {
    showCourtyards: true,
  })
})
