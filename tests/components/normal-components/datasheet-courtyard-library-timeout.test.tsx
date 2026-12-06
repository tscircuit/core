import { expect, test } from "bun:test"
import { fp } from "@tscircuit/footprinter"
import type { PartsEngine } from "@tscircuit/props"
import referenceResponse from "tests/fixtures/assets/datasheet-courtyard-references/smaj16a.json"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("a stalled optional reference library cannot prevent a board from finishing", async () => {
  const partsEngine: PartsEngine = {
    findPart: async () => ({ jlcpcb: ["C908195"] }),
    fetchPartCircuitJson: async () => fp.string("sma").circuitJson(),
  }
  const platformFetch: typeof fetch = Object.assign(
    async () =>
      Response.json({
        datasheet: {
          ...referenceResponse.datasheet,
          footprinter_string: "kicad:Diode_SMD:D_SMA",
        },
      }),
    { preconnect: () => {} },
  )
  let libraryCalls = 0
  const { circuit } = getTestFixture({
    platform: {
      platformFetch,
      footprintLibraryMap: {
        kicad: async () => {
          libraryCalls++
          return new Promise(() => {})
        },
      },
    },
  })
  circuit.add(
    <board width={12} height={9} partsEngine={partsEngine} routingDisabled>
      <diode
        name="D_NARROW"
        manufacturerPartNumber="SMAJ16A"
        footprint={
          <footprint>
            <smtpad
              portHints={["1"]}
              pcbX={-2}
              width={2.5}
              height={1.8}
              shape="rect"
            />
            <smtpad
              portHints={["2"]}
              pcbX={2}
              width={2.5}
              height={1.8}
              shape="rect"
            />
            <courtyardrect width={6.5} height={1.8} />
          </footprint>
        }
      />
      <pcbnotetext
        pcbY={3}
        text="Optional KiCad reference never responds"
        fontSize={0.4}
      />
      <pcbnotetext
        pcbY={-3}
        text="Board must finish; supplier courtyard still warns"
        fontSize={0.4}
      />
    </board>,
  )
  await circuit.renderUntilSettled()
  expect(libraryCalls).toBe(1)
  expect(circuit.isDoneRendering()).toBe(true)
  const warnings = circuit.db.supplier_footprint_mismatch_warning.list()
  expect(warnings).toHaveLength(1)
  expect(warnings[0].message).toContain("jlcpcb:C908195")
  expect(circuit.db.source_part_not_found_warning.list()).toHaveLength(0)
  await expect(circuit).toMatchPcbSnapshot(import.meta.path, {
    showCourtyards: true,
  })
}, 8_000)
