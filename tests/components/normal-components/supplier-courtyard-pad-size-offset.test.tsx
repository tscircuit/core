import { expect, test } from "bun:test"
import type { PartsEngine } from "@tscircuit/props"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("a larger pad cannot hide a misplaced courtyard", async () => {
  const { circuit: supplier } = getTestFixture()
  supplier.add(
    <board width={10} height={8} routingDisabled>
      <diode
        name="D_SUPPLIER"
        footprint={
          <footprint>
            <smtpad
              portHints={["1"]}
              pcbX={-1}
              width={0.8}
              height={0.8}
              shape="rect"
            />
            <smtpad
              portHints={["2"]}
              pcbX={1}
              width={0.8}
              height={0.8}
              shape="rect"
            />
            <courtyardrect width={4} height={3} />
          </footprint>
        }
      />
    </board>,
  )
  await supplier.renderUntilSettled()
  const supplierFootprint = supplier.getCircuitJson()
  const partsEngine: PartsEngine = {
    findPart: async () => ({ jlcpcb: ["C_EXAMPLE"] }),
    fetchPartCircuitJson: async () => supplierFootprint,
  }
  const footprint = (
    <footprint>
      <smtpad
        portHints={["1"]}
        pcbX={-1}
        width={1.4}
        height={0.8}
        shape="rect"
      />
      <smtpad
        portHints={["2"]}
        pcbX={1}
        width={0.8}
        height={0.8}
        shape="rect"
      />
      <courtyardrect pcbX={-0.15} width={4} height={3} />
    </footprint>
  )
  const { circuit } = getTestFixture()
  circuit.add(
    <board width={14} height={12} partsEngine={partsEngine} routingDisabled>
      <diode name="D_TOP" footprint={footprint} pcbX={-3} pcbRotation={90} />
      <diode
        name="D_BOTTOM"
        footprint={footprint}
        pcbX={3}
        pcbRotation={270}
        layer="bottom"
      />
      <pcbnotetext
        pcbY={4.5}
        text="Courtyard shifted 0.15 mm; pad 1 is wider"
        fontSize={0.4}
      />
      <pcbnotetext
        pcbY={-4.5}
        text="Both placements must warn about 0.45 mm2 uncovered"
        fontSize={0.35}
      />
    </board>,
  )
  await circuit.renderUntilSettled()
  const warnings = circuit.db.supplier_footprint_mismatch_warning.list()
  expect(warnings).toHaveLength(2)
  expect(warnings.map(({ message }) => message).sort()).toEqual([
    'diode "D_BOTTOM" courtyard does not contain the reference courtyard for jlcpcb:C_EXAMPLE (0.45 mm² uncovered). Adjust the courtyard to contain the reference outline.',
    'diode "D_TOP" courtyard does not contain the reference courtyard for jlcpcb:C_EXAMPLE (0.45 mm² uncovered). Adjust the courtyard to contain the reference outline.',
  ])
  await expect(circuit).toMatchPcbSnapshot(import.meta.path, {
    showCourtyards: true,
  })
})
