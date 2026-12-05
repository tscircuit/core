import { expect, test } from "bun:test"
import type { PartsEngine } from "@tscircuit/props"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("asymmetric courtyards follow pads at every quarter turn, on both layers and in nested groups", async () => {
  const footprint = (
    <footprint>
      <smtpad
        portHints={["1"]}
        pcbX={-1}
        width={0.8}
        height={0.9}
        shape="rect"
      />
      <smtpad
        portHints={["2"]}
        pcbX={1}
        width={0.8}
        height={0.9}
        shape="rect"
      />
      <courtyardoutline
        outline={[
          { x: -1.8, y: -0.7 },
          { x: 1.8, y: -0.7 },
          { x: 1.8, y: 0.5 },
          { x: 1.4, y: 0.9 },
          { x: -1.8, y: 0.9 },
        ]}
      />
    </footprint>
  )
  const { circuit: referenceCircuit } = getTestFixture()
  referenceCircuit.add(
    <board width={8} height={6} routingDisabled>
      <capacitor name="C_REFERENCE" capacitance="100nF" footprint={footprint} />
    </board>,
  )
  await referenceCircuit.renderUntilSettled()
  const referenceFootprint = referenceCircuit.getCircuitJson()
  const beforeCheck = structuredClone(referenceFootprint)
  const partsEngine: PartsEngine = {
    findPart: async () => ({ jlcpcb: ["C_REFERENCE"] }),
    fetchPartCircuitJson: async () => referenceFootprint,
  }
  const { circuit } = getTestFixture()
  circuit.add(
    <board width={32} height={20} partsEngine={partsEngine} routingDisabled>
      <capacitor
        name="C_T0"
        capacitance="100nF"
        footprint={footprint}
        pcbX={-12}
        pcbY={4}
        pcbRotation={0}
      />
      <capacitor
        name="C_T90"
        capacitance="100nF"
        footprint={footprint}
        pcbX={-4}
        pcbY={4}
        pcbRotation={90}
      />
      <capacitor
        name="C_T180"
        capacitance="100nF"
        footprint={footprint}
        pcbX={4}
        pcbY={4}
        pcbRotation={180}
      />
      <capacitor
        name="C_T270"
        capacitance="100nF"
        footprint={footprint}
        pcbX={12}
        pcbY={4}
        pcbRotation={270}
      />
      <capacitor
        name="C_B0"
        capacitance="100nF"
        footprint={footprint}
        pcbX={-12}
        pcbY={-4}
        pcbRotation={0}
        layer="bottom"
      />
      <capacitor
        name="C_B90"
        capacitance="100nF"
        footprint={footprint}
        pcbX={-4}
        pcbY={-4}
        pcbRotation={90}
        layer="bottom"
      />
      <capacitor
        name="C_B180"
        capacitance="100nF"
        footprint={footprint}
        pcbX={4}
        pcbY={-4}
        pcbRotation={180}
        layer="bottom"
      />
      <capacitor
        name="C_B270"
        capacitance="100nF"
        footprint={footprint}
        pcbX={12}
        pcbY={-4}
        pcbRotation={270}
        layer="bottom"
      />
      <group pcbRotation={30}>
        <group pcbRotation={-45}>
          <capacitor
            name="C_NESTED"
            capacitance="100nF"
            footprint={footprint}
            pcbX={1}
            pcbRotation={180}
            layer="bottom"
          />
        </group>
      </group>
      <pcbnotetext
        pcbY={8.5}
        text="Asymmetric reference courtyard: top 0/90/180/270 deg"
        fontSize={0.5}
      />
      <pcbnotetext
        pcbY={-8.5}
        text="Bottom 0/90/180/270 deg; nested 30/-45 deg groups: all pass"
        fontSize={0.5}
      />
    </board>,
  )
  await circuit.renderUntilSettled()
  expect(circuit.db.supplier_footprint_mismatch_warning.list()).toHaveLength(0)
  expect(referenceFootprint).toEqual(beforeCheck)
  await expect(circuit).toMatchPcbSnapshot(import.meta.path, {
    showCourtyards: true,
    layer: "top",
    width: 1200,
    height: 800,
  })
  await expect(circuit).toMatchPcbSnapshot(
    import.meta.path.replace(".test.tsx", "-bottom.test.tsx"),
    { showCourtyards: true, layer: "bottom", width: 1200, height: 800 },
  )
})
