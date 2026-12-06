import { expect, test } from "bun:test"
import { fp } from "@tscircuit/footprinter"
import type { PartsEngine } from "@tscircuit/props"
import referenceResponse from "tests/fixtures/assets/datasheet-courtyard-references/tmp102aidrlr.json"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("a real datasheet reference agrees at every quarter turn on both board sides", async () => {
  const footprint = referenceResponse.datasheet.footprinter_string
  const supplierFootprint = fp.string(footprint).circuitJson()
  const partsEngine: PartsEngine = {
    findPart: async () => ({ jlcpcb: ["C_TEMP"] }),
    fetchPartCircuitJson: async () => supplierFootprint,
  }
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
    <board width={24} height={20} partsEngine={partsEngine} routingDisabled>
      <chip
        name="U_T0"
        manufacturerPartNumber="TMP102AIDRLR"
        footprint={footprint}
        pcbX={-9}
        pcbY={3}
      />
      <chip
        name="U_T90"
        manufacturerPartNumber="TMP102AIDRLR"
        footprint={footprint}
        pcbX={-3}
        pcbY={3}
        pcbRotation={90}
      />
      <chip
        name="U_T180"
        manufacturerPartNumber="TMP102AIDRLR"
        footprint={footprint}
        pcbX={3}
        pcbY={3}
        pcbRotation={180}
      />
      <chip
        name="U_T270"
        manufacturerPartNumber="TMP102AIDRLR"
        footprint={footprint}
        pcbX={9}
        pcbY={3}
        pcbRotation={270}
      />
      <group pcbX={1} pcbY={-1} pcbRotation={90}>
        <chip
          name="U_B0"
          manufacturerPartNumber="TMP102AIDRLR"
          footprint={footprint}
          pcbX={-3}
          pcbY={10}
          layer="bottom"
        />
        <chip
          name="U_B90"
          manufacturerPartNumber="TMP102AIDRLR"
          footprint={footprint}
          pcbX={-3}
          pcbY={4}
          pcbRotation={90}
          layer="bottom"
        />
        <chip
          name="U_B180"
          manufacturerPartNumber="TMP102AIDRLR"
          footprint={footprint}
          pcbX={-3}
          pcbY={-2}
          pcbRotation={180}
          layer="bottom"
        />
        <chip
          name="U_B270"
          manufacturerPartNumber="TMP102AIDRLR"
          footprint={footprint}
          pcbX={-3}
          pcbY={-8}
          pcbRotation={270}
          layer="bottom"
        />
      </group>
      <pcbnotetext
        pcbY={8}
        text="TMP102: 0 / 90 / 180 / 270 degrees"
        fontSize={0.45}
      />
      <pcbnotetext
        pcbY={-8}
        text="Top and bottom (rotated group); all must match"
        fontSize={0.4}
      />
    </board>,
  )
  await circuit.renderUntilSettled()
  expect(circuit.db.supplier_footprint_mismatch_warning.list()).toHaveLength(0)
  expect(requests).toBe(1)
  expect(circuit.db.pcb_smtpad.list()).toHaveLength(48)
  await expect(circuit).toMatchPcbSnapshot(import.meta.path, {
    showCourtyards: true,
  })
  await expect(circuit).toMatchPcbSnapshot(
    import.meta.path.replace(".test.tsx", "-bottom.test.tsx"),
    { showCourtyards: true, layer: "bottom" },
  )
})
