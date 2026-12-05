import { expect, test } from "bun:test"
import { getNema8TvsReferencePartsEngine } from "tests/fixtures/get-nema8-tvs-reference-parts-engine"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("cannot rotate the reference courtyard independently of matching pins", async () => {
  const partsEngine = await getNema8TvsReferencePartsEngine()
  const { circuit } = getTestFixture()
  circuit.add(
    <board width={12} height={10} partsEngine={partsEngine} routingDisabled>
      <diode
        name="D_ROTATED_COURTYARD"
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
            <courtyardrect width={6.4848} height={3} pcbRotation={90} />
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
        pcbY={4.2}
        text="Pins match; only the local courtyard is turned 90 deg"
        fontSize={0.35}
      />
      <pcbnotetext
        pcbY={-4.2}
        text="Equal courtyard area does not establish containment"
        fontSize={0.35}
      />
    </board>,
  )
  await circuit.renderUntilSettled()
  const warnings = circuit.db.supplier_footprint_mismatch_warning.list()
  expect(warnings).toHaveLength(1)
  expect(warnings[0].footprint_copper_intersection_over_union).toBe(1)
  await expect(circuit).toMatchPcbSnapshot(import.meta.path, {
    showCourtyards: true,
  })
})
