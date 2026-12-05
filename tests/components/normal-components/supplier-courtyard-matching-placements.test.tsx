import { expect, test } from "bun:test"
import { getMatching0603PartsEngine } from "tests/fixtures/get-matching-0603-parts-engine"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("matching reference courtyards pass after nested placement, rotation and a layer flip", async () => {
  const partsEngine = await getMatching0603PartsEngine()
  const { circuit } = getTestFixture()
  circuit.add(
    <board width={24} height={14} partsEngine={partsEngine} routingDisabled>
      <capacitor
        name="C_TOP"
        capacitance="100nF"
        footprint="0603"
        pcbX={-7}
        pcbY={2}
        pcbRotation={90}
      />
      <capacitor
        name="C_BOTTOM"
        capacitance="100nF"
        footprint="0603"
        pcbX={7}
        pcbY={2}
        pcbRotation={37}
        layer="bottom"
      />
      <group pcbX={-5} pcbY={-3} pcbRotation={30}>
        <group pcbX={2} pcbRotation={-45}>
          <capacitor
            name="C_NESTED"
            capacitance="100nF"
            footprint="0603"
            pcbX={1}
            pcbY={1}
            pcbRotation={180}
            layer="bottom"
          />
        </group>
      </group>
      <capacitor
        name="C_TURN"
        capacitance="100nF"
        footprint="0603"
        pcbX={6}
        pcbY={-3}
        pcbRotation={270}
      />
      <pcbnotetext
        pcbY={5.5}
        text="Matching supplier courtyards: no size warnings"
        fontSize={0.5}
      />
      <pcbnotetext
        pcbY={-5.5}
        text="Top 90/270 deg; bottom 37 deg and nested rotations"
        fontSize={0.45}
      />
    </board>,
  )
  await circuit.renderUntilSettled()
  expect(circuit.db.supplier_footprint_mismatch_warning.list()).toHaveLength(0)
  await expect(circuit).toMatchPcbSnapshot(import.meta.path, {
    showCourtyards: true,
    layer: "top",
  })
  await expect(circuit).toMatchPcbSnapshot(
    import.meta.path.replace(".test.tsx", "-bottom.test.tsx"),
    { showCourtyards: true, layer: "bottom" },
  )
})
