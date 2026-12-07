import { expect, test } from "bun:test"
import type { PartsEngine } from "@tscircuit/props"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("wider pads do not move a matching courtyard on either board side", async () => {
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
  const originalSupplier = structuredClone(supplierFootprint)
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
      <courtyardrect width={4} height={3} />
    </footprint>
  )
  const { circuit } = getTestFixture()
  circuit.add(
    <board width={26} height={16} partsEngine={partsEngine} routingDisabled>
      <diode name="D_T0" footprint={footprint} pcbX={-9} pcbY={3} />
      <diode
        name="D_T90"
        footprint={footprint}
        pcbX={-3}
        pcbY={3}
        pcbRotation={90}
      />
      <diode
        name="D_T180"
        footprint={footprint}
        pcbX={3}
        pcbY={3}
        pcbRotation={180}
      />
      <diode
        name="D_T270"
        footprint={footprint}
        pcbX={9}
        pcbY={3}
        pcbRotation={270}
      />
      <diode
        name="D_B0"
        footprint={footprint}
        pcbX={-9}
        pcbY={-3}
        layer="bottom"
      />
      <diode
        name="D_B90"
        footprint={footprint}
        pcbX={-3}
        pcbY={-3}
        pcbRotation={90}
        layer="bottom"
      />
      <diode
        name="D_B180"
        footprint={footprint}
        pcbX={3}
        pcbY={-3}
        pcbRotation={180}
        layer="bottom"
      />
      <diode
        name="D_B270"
        footprint={footprint}
        pcbX={9}
        pcbY={-3}
        pcbRotation={270}
        layer="bottom"
      />
      <pcbnotetext
        pcbY={6.5}
        text="Same pin centers and 4 x 3 mm courtyard; one wider pad"
        fontSize={0.4}
      />
      <pcbnotetext
        pcbY={-6.5}
        text="All quarter turns on both sides must match"
        fontSize={0.4}
      />
    </board>,
  )
  await circuit.renderUntilSettled()
  expect(circuit.db.supplier_footprint_mismatch_warning.list()).toHaveLength(0)
  expect(supplierFootprint).toEqual(originalSupplier)
  await expect(circuit).toMatchPcbSnapshot(import.meta.path, {
    showCourtyards: true,
  })
  await expect(circuit).toMatchPcbSnapshot(
    import.meta.path.replace(".test.tsx", "-bottom.test.tsx"),
    { showCourtyards: true, layer: "bottom" },
  )
})
