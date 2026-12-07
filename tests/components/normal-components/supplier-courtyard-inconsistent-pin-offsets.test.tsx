import { expect, test } from "bun:test"
import type { PartsEngine } from "@tscircuit/props"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("incompatible pin offsets cannot invent a matching courtyard translation", async () => {
  const { circuit: supplier } = getTestFixture()
  supplier.add(
    <board width={10} height={8} routingDisabled>
      <chip
        name="U_SUPPLIER"
        footprint={
          <footprint>
            <smtpad
              portHints={["1"]}
              pcbX={-1}
              pcbY={1}
              width={0.8}
              height={0.8}
              shape="rect"
            />
            <smtpad
              portHints={["2"]}
              pcbX={-1}
              pcbY={-1}
              width={0.8}
              height={0.8}
              shape="rect"
            />
            <smtpad
              portHints={["3"]}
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
  const originalSupplier = structuredClone(supplierFootprint)
  const partsEngine: PartsEngine = {
    findPart: async () => ({}),
    fetchPartCircuitJson: async () => supplierFootprint,
  }
  const { circuit } = getTestFixture()
  circuit.add(
    <board width={16} height={9} partsEngine={partsEngine} routingDisabled>
      <chip
        name="U_SHIFTED"
        pcbX={-4}
        supplierPartNumbers={{ jlcpcb: ["C_EXAMPLE"] }}
        footprint={
          <footprint>
            <smtpad
              portHints={["1"]}
              pcbX={-1}
              pcbY={1}
              width={0.8}
              height={0.8}
              shape="rect"
            />
            <smtpad
              portHints={["2"]}
              pcbX={-1}
              pcbY={-1}
              width={0.8}
              height={0.8}
              shape="rect"
            />
            <smtpad
              portHints={["3"]}
              pcbX={1.3}
              width={0.8}
              height={0.8}
              shape="rect"
            />
            <courtyardrect pcbX={0.1} width={4} height={3} />
          </footprint>
        }
      />
      <chip
        name="U_CENTERED"
        pcbX={4}
        supplierPartNumbers={{ jlcpcb: ["C_EXAMPLE"] }}
        footprint={
          <footprint>
            <smtpad
              portHints={["1"]}
              pcbX={-1}
              pcbY={1}
              width={0.8}
              height={0.8}
              shape="rect"
            />
            <smtpad
              portHints={["2"]}
              pcbX={-1}
              pcbY={-1}
              width={0.8}
              height={0.8}
              shape="rect"
            />
            <smtpad
              portHints={["3"]}
              pcbX={1.3}
              width={0.8}
              height={0.8}
              shape="rect"
            />
            <courtyardrect width={4} height={3} />
          </footprint>
        }
      />
      <pcbnotetext
        pcbY={3.4}
        text="Only pin 3 moved by 0.3 mm: no shared rigid alignment"
        fontSize={0.35}
      />
      <pcbnotetext
        pcbY={-3.4}
        text="Courtyard shifted 0.1 mm / unchanged: both need review, not an averaged pass"
        fontSize={0.3}
      />
    </board>,
  )
  await circuit.renderUntilSettled()
  const warnings = circuit.db.supplier_footprint_mismatch_warning.list()
  expect(warnings).toHaveLength(2)
  for (const warning of warnings) {
    expect(warning.message).toContain(
      "numbered pad centers do not share a rigid alignment",
    )
    expect(warning.message).not.toContain("mm² uncovered")
  }
  expect(supplierFootprint).toEqual(originalSupplier)
  await expect(circuit).toMatchPcbSnapshot(import.meta.path, {
    showCourtyards: true,
    showPinNumbers: true,
  })
})
