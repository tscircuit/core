import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("component-relative pcb calc inside a group emits no invalid property errors", async () => {
  const { circuit } = getTestFixture()

  circuit.add(
    <board width="40mm" height="30mm" routingDisabled>
      <chip name="U1" footprint="soic8" pcbX={0} pcbY={0} />
      <group name="front">
        <capacitor
          name="C1"
          capacitance="100nF"
          footprint="0603"
          pcbRotation={90}
          pcbX="calc(U1.maxX + 2mm)"
          pcbY="calc(U1.y)"
        />
      </group>
      <pcbnotetext
        pcbX={0}
        pcbY={-12}
        text="C1 is placed right of U1 by calc refs"
        fontSize={1.2}
      />
    </board>,
  )

  circuit.render()

  const invalidPropertyErrors =
    circuit.db.source_invalid_component_property_error.list()
  expect(invalidPropertyErrors).toHaveLength(0)

  await expect(circuit).toMatchPcbSnapshot(import.meta.path)
})
