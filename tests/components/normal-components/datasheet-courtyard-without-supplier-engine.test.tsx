import { expect, test } from "bun:test"
import referenceResponse from "tests/fixtures/assets/datasheet-courtyard-references/smaj16a.json"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("an independent datasheet courtyard does not require a supplier engine", async () => {
  let requests = 0
  const platformFetch: typeof fetch = Object.assign(
    async () => {
      requests++
      return Response.json(referenceResponse)
    },
    { preconnect: () => {} },
  )
  const { circuit } = getTestFixture({ platform: { platformFetch } })
  circuit.add(
    <board width={12} height={9} routingDisabled>
      <diode
        name="D_MPN_ONLY"
        manufacturerPartNumber="SMAJ16A"
        footprint="0603"
      />
      <pcbnotetext
        pcbY={3}
        text="SMAJ16A with a deliberately too-small 0603 footprint"
        fontSize={0.35}
      />
      <pcbnotetext
        pcbY={-3}
        text="Datasheet check must warn without a supplier engine"
        fontSize={0.35}
      />
    </board>,
  )
  await circuit.renderUntilSettled()
  const warnings = circuit.db.supplier_footprint_mismatch_warning.list()
  expect(warnings).toHaveLength(1)
  expect(warnings[0].message).toContain("datasheet SMAJ16A")
  expect(warnings[0].supplier_name).toBeUndefined()
  expect(warnings[0].supplier_part_number).toBeUndefined()
  expect(requests).toBe(1)
  await expect(circuit).toMatchPcbSnapshot(import.meta.path, {
    showCourtyards: true,
  })
})
