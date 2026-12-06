import { expect, test } from "bun:test"
import { fp } from "@tscircuit/footprinter"
import type { PartsEngine } from "@tscircuit/props"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("an optional datasheet outage preserves supplier courtyard detection and the board footprint", async () => {
  const partsEngine: PartsEngine = {
    findPart: async () => ({ jlcpcb: ["C908195"] }),
    fetchPartCircuitJson: async () => fp.string("sma").circuitJson(),
  }
  let requests = 0
  const platformFetch: typeof fetch = Object.assign(
    async () => {
      requests++
      throw new Error("Datasheet service unavailable")
    },
    { preconnect: () => {} },
  )
  const { circuit } = getTestFixture({ platform: { platformFetch } })
  circuit.add(
    <board width={12} height={7} partsEngine={partsEngine} routingDisabled>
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
        pcbY={2.5}
        text="Deliberately narrow courtyard; datasheet API unavailable"
        fontSize={0.35}
      />
      <pcbnotetext
        pcbY={-2.5}
        text="Supplier mismatch must still warn; pads stay unchanged"
        fontSize={0.35}
      />
    </board>,
  )
  await circuit.renderUntilSettled()
  expect(requests).toBe(1)
  const warnings = circuit.db.supplier_footprint_mismatch_warning.list()
  expect(warnings).toHaveLength(1)
  expect(warnings[0].message).toContain(
    'diode "D_NARROW" courtyard does not contain the reference courtyard for jlcpcb:C908195',
  )
  expect(circuit.db.source_part_not_found_warning.list()).toHaveLength(0)
  expect(circuit.db.pcb_smtpad.list()).toHaveLength(2)
  expect(circuit.db.pcb_smtpad.list()).toMatchObject([
    { x: -2, y: 0, width: 2.5, height: 1.8 },
    { x: 2, y: 0, width: 2.5, height: 1.8 },
  ])
  await expect(circuit).toMatchPcbSnapshot(import.meta.path, {
    showCourtyards: true,
  })
})
