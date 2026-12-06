import { expect, test } from "bun:test"
import type { PartsEngine } from "@tscircuit/props"
import referenceResponse from "tests/fixtures/assets/datasheet-courtyard-references/smaj16a.json"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("a stale authored part number cannot validate a different selected supplier part", async () => {
  // Controlled variants: keep copper identical so identity is the only distinction.
  const { circuit: supplier } = getTestFixture()
  supplier.add(
    <board width={12} height={10} routingDisabled>
      <diode
        name="D_SELECTED"
        manufacturerPartNumber="SMAJ18A"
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
            <courtyardrect width={7} height={4} />
          </footprint>
        }
      />
    </board>,
  )
  await supplier.renderUntilSettled()
  const supplierFootprint = supplier.getCircuitJson()
  const partsEngine: PartsEngine = {
    findPart: async () => ({}),
    fetchPartCircuitJson: async () => supplierFootprint,
  }
  const requestedChips: (string | null)[] = []
  const platformFetch: typeof fetch = Object.assign(
    async (url: string | URL | Request) => {
      const chip = new URL(String(url)).searchParams.get("chip_name")
      requestedChips.push(chip)
      if (chip === "smaj16a") return Response.json(referenceResponse)
      return new Response(null, { status: 404 })
    },
    { preconnect: () => {} },
  )
  const { circuit } = getTestFixture({ platform: { platformFetch } })
  circuit.add(
    <board width={12} height={10} partsEngine={partsEngine} routingDisabled>
      <diode
        name="D_STALE"
        manufacturerPartNumber="SMAJ16A"
        supplierPartNumbers={{ jlcpcb: ["C_SELECTED"] }}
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
            <courtyardrect width={7} height={3.5} />
          </footprint>
        }
      />
      <pcbnoterect width={7} height={4} />
      <pcbnotetext
        pcbY={3.5}
        text="Authored SMAJ16A; selected supplier identifies SMAJ18A"
        fontSize={0.35}
      />
      <pcbnotetext
        pcbY={-3.5}
        text="Flag the identity conflict; do not accept the smaller reference"
        fontSize={0.35}
      />
    </board>,
  )
  await circuit.renderUntilSettled()
  const errors = circuit.db.source_component_misconfigured_error.list()
  expect(errors).toHaveLength(1)
  expect(errors[0].message).toBe(
    'diode "D_STALE" specifies manufacturer part SMAJ16A, but selected supplier part jlcpcb:C_SELECTED identifies SMAJ18A. Use matching manufacturer and supplier part numbers.',
  )
  expect(requestedChips).toEqual(["smaj18a"])
  const warnings = circuit.db.supplier_footprint_mismatch_warning.list()
  expect(warnings).toHaveLength(1)
  expect(warnings[0].message).toContain(
    "jlcpcb:C_SELECTED (3.50 mm² uncovered)",
  )
  await expect(circuit).toMatchPcbSnapshot(import.meta.path, {
    showCourtyards: true,
  })
})
